import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { toast } from "sonner";

interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before_json: any;
  after_json: any;
  created_at: string;
  ip: string | null;
  admin_user: {
    username: string;
  };
}

export function AuditLogsViewer({ accessToken }: { accessToken: string }) {
  const [logs, setLogs] = React.useState<AuditLog[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [actionFilter, setActionFilter] = React.useState<string>("all");
  const [entityTypeFilter, setEntityTypeFilter] = React.useState<string>("all");

  React.useEffect(() => {
    fetchLogs();
  }, [page, actionFilter, entityTypeFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });

      if (actionFilter && actionFilter !== 'all') params.append('action', actionFilter);
      if (entityTypeFilter && entityTypeFilter !== 'all') params.append('entityType', entityTypeFilter);

      const { data, error } = await supabase.functions.invoke('admin-audit-logs', {
        body: { 
          page, 
          limit: 20, 
          action: actionFilter !== 'all' ? actionFilter : undefined, 
          entityType: entityTypeFilter !== 'all' ? entityTypeFilter : undefined 
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      setLogs(data.logs);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionBadgeVariant = (action: string) => {
    if (action.includes('DELETE') || action.includes('BAN')) return 'destructive';
    if (action.includes('CREATE') || action.includes('APPROVE')) return 'default';
    if (action.includes('UPDATE') || action.includes('ADJUST')) return 'secondary';
    return 'outline';
  };

  const exportToCSV = () => {
    const headers = ['Action', 'Entity Type', 'Entity ID', 'Admin User', 'IP Address', 'Timestamp'];
    const csvData = logs.map(log => [
      log.action,
      log.entity_type,
      log.entity_id || 'N/A',
      log.admin_user?.username || 'Unknown',
      log.ip || 'N/A',
      new Date(log.created_at).toLocaleString()
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Audit logs exported to CSV');
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Audit Log Filters</CardTitle>
          <Button onClick={exportToCSV} variant="outline" size="sm" disabled={logs.length === 0}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="BAN_USER">Ban User</SelectItem>
                <SelectItem value="UNBAN_USER">Unban User</SelectItem>
                <SelectItem value="ADJUST_BALANCE">Adjust Balance</SelectItem>
                <SelectItem value="CHANGE_ROLE">Change Role</SelectItem>
                <SelectItem value="RESOLVE_MARKET">Resolve Market</SelectItem>
              </SelectContent>
            </Select>

            <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by entity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="market">Market</SelectItem>
                <SelectItem value="trade">Trade</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => {
                setActionFilter("all");
                setEntityTypeFilter("all");
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Loading audit logs...</div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {logs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No audit logs found</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant={getActionBadgeVariant(log.action)}>
                            {log.action}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {log.entity_type}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="text-sm">
                        <span className="font-medium">Admin:</span> {log.admin_user.username}
                      </div>

                      {log.entity_id && (
                        <div className="text-sm">
                          <span className="font-medium">Entity ID:</span> {log.entity_id}
                        </div>
                      )}

                      {log.after_json && (
                        <div className="text-xs bg-muted p-2 rounded mt-2">
                          <span className="font-medium">Details:</span>
                          <pre className="mt-1 overflow-auto">
                            {JSON.stringify(log.after_json, null, 2)}
                          </pre>
                        </div>
                      )}

                      {log.ip && (
                        <div className="text-xs text-muted-foreground">
                          IP: {log.ip}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
