import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, XCircle, Calendar, User } from "lucide-react";
import { toast } from "sonner";

interface ResolutionLog {
  id: string;
  action: string;
  entity_id: string;
  created_at: string;
  after_json: {
    resolution: string;
    totalPaidOut: number;
    winnersCount: number;
    platformCommission: number;
    marketTitle?: string;
  };
  admin_user: {
    username: string;
  };
}

export function MarketResolutionHistory({ accessToken }: { accessToken: string }) {
  const [logs, setLogs] = React.useState<ResolutionLog[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchResolutionHistory();
  }, []);

  const fetchResolutionHistory = async () => {
    try {
      setLoading(true);
      
      // Fetch audit logs for market resolutions
      const { data, error } = await supabase
        .from('audit_logs')
        .select(`
          id,
          action,
          entity_id,
          created_at,
          after_json,
          admin_user:users!audit_logs_admin_user_id_fkey(username)
        `)
        .eq('action', 'RESOLVE_MARKET')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setLogs(data as any || []);
    } catch (error) {
      console.error('Error fetching resolution history:', error);
      toast.error('Failed to load resolution history');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Market Resolution History
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Complete audit trail of all market resolutions
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading resolution history...</div>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No market resolutions yet</p>
          </div>
        ) : (
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {logs.map((log) => {
                const resolution = log.after_json?.resolution;
                const isYes = resolution === 'YES';
                
                return (
                  <div
                    key={log.id}
                    className="border rounded-lg p-4 bg-card hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-2">
                        {isYes ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600" />
                        )}
                        <Badge
                          variant={isYes ? "default" : "destructive"}
                          className={isYes ? "bg-green-600" : ""}
                        >
                          Resolved: {resolution}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>

                    {log.after_json?.marketTitle && (
                      <div className="mb-3">
                        <p className="text-sm font-medium">{log.after_json.marketTitle}</p>
                        <p className="text-xs text-muted-foreground">ID: {log.entity_id}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Total Paid Out</p>
                        <p className="font-semibold">
                          ${log.after_json?.totalPaidOut?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Winners</p>
                        <p className="font-semibold">
                          {log.after_json?.winnersCount || 0} users
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Platform Fee (18%)</p>
                        <p className="font-semibold text-blue-600">
                          ${log.after_json?.platformCommission?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Resolved by <span className="font-medium text-foreground">{log.admin_user.username}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
