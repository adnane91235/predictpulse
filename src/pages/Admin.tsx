import React from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Merge, 
  Loader2, 
  TrendingUp,
  Users,
  DollarSign,
  Settings,
  BarChart3
} from "lucide-react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { UsersTable } from "@/components/admin/UsersTable";
import { FinanceDashboard } from "@/components/admin/FinanceDashboard";
import { AuditLogsViewer } from "@/components/admin/AuditLogsViewer";
import { MarketCreationForm } from "@/components/admin/MarketCreationForm";
import { CreateAdminUser } from "@/components/admin/CreateAdminUser";
import { MarketResolutionHistory } from "@/components/admin/MarketResolutionHistory";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function Admin() {
  const navigate = useNavigate();
  const [adminSession, setAdminSession] = React.useState<any>(null);
  const [adminUser, setAdminUser] = React.useState<any>(null);
  const [markets, setMarkets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [resolving, setResolving] = React.useState<string | null>(null);
  const [merging, setMerging] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [currentTab, setCurrentTab] = React.useState<"overview" | "markets" | "users" | "finance" | "system">("overview");
  const [confirmResolve, setConfirmResolve] = React.useState<{
    marketId: string;
    resolution: 'YES' | 'NO';
    marketTitle: string;
  } | null>(null);

  React.useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        toast.error("Please sign in to access the admin panel");
        navigate("/admin-login");
        return;
      }

      setAdminSession(session);

      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error || !userData || !['ADMIN', 'OWNER', 'MOD'].includes(userData.role)) {
        toast.error("You don't have admin privileges");
        await supabase.auth.signOut();
        navigate("/admin-login");
        return;
      }

      setAdminUser(userData);
      setLoading(false);
    };

    checkAdminAccess();
  }, [navigate]);

  React.useEffect(() => {
    if (adminSession) {
      fetchOpenMarkets();
    }
  }, [adminSession]);

  const fetchOpenMarkets = async () => {
    setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('markets')
        .select('*')
        .eq('status', 'open')
        .order('ends_at', { ascending: true });

      if (error) throw error;
      setMarkets(data || []);
      toast.success('Markets refreshed');
    } catch (error) {
      console.error('Error fetching markets:', error);
      toast.error('Failed to load markets');
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmResolve = async () => {
    if (!confirmResolve || !adminSession) {
      toast.error("Please sign in");
      return;
    }

    const { marketId, resolution } = confirmResolve;
    setResolving(marketId);
    setConfirmResolve(null);

    try {
      const { error } = await supabase.functions.invoke('market-resolve', {
        body: { marketId, resolution }
      });

      if (error) throw error;

      toast.success(`Market resolved as ${resolution}`);
      await fetchOpenMarkets();
    } catch (error: any) {
      console.error('Error resolving market:', error);
      toast.error(error?.message || 'Failed to resolve market');
    } finally {
      setResolving(null);
    }
  };

  const mergeDuplicates = async () => {
    setMerging(true);
    try {
      const { data, error } = await supabase.functions.invoke('merge-duplicates');
      
      if (error) throw error;
      
      toast.success(data?.message || 'Duplicates merged successfully');
      await fetchOpenMarkets();
    } catch (error: any) {
      console.error('Error merging duplicates:', error);
      toast.error(error?.message || 'Failed to merge duplicates');
    } finally {
      setMerging(false);
    }
  };

  if (loading || !adminSession || !adminUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar active={currentTab} onSelect={setCurrentTab} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            onRefresh={currentTab === "markets" ? fetchOpenMarkets : undefined}
            onMerge={currentTab === "markets" ? mergeDuplicates : undefined}
            merging={merging}
            refreshing={refreshing}
          />

          <main className="flex-1 overflow-y-auto bg-muted/30">
            <div className="container mx-auto p-6 space-y-6 max-w-7xl">
              {currentTab === "overview" && (
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Dashboard Overview</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card className="p-6 border-border/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Markets</p>
                          <p className="text-3xl font-bold mt-1">{markets.length}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-primary/10">
                          <TrendingUp className="h-6 w-6 text-primary" />
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-6 border-border/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Active Users</p>
                          <p className="text-3xl font-bold mt-1">-</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-500/10">
                          <Users className="h-6 w-6 text-blue-500" />
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-6 border-border/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Volume</p>
                          <p className="text-3xl font-bold mt-1">-</p>
                        </div>
                        <div className="p-3 rounded-lg bg-green-500/10">
                          <DollarSign className="h-6 w-6 text-green-500" />
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-6 border-border/50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">System Status</p>
                          <p className="text-xl font-bold mt-1 text-green-500">Healthy</p>
                        </div>
                        <div className="p-3 rounded-lg bg-green-500/10">
                          <Settings className="h-6 w-6 text-green-500" />
                        </div>
                      </div>
                    </Card>
                  </div>

                  <Card className="p-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <Button 
                        onClick={() => setCurrentTab("markets")} 
                        variant="outline" 
                        className="h-24 flex-col gap-2"
                      >
                        <TrendingUp className="h-5 w-5" />
                        <span>Markets</span>
                      </Button>
                      <Button 
                        onClick={() => setCurrentTab("users")} 
                        variant="outline" 
                        className="h-24 flex-col gap-2"
                      >
                        <Users className="h-5 w-5" />
                        <span>Users</span>
                      </Button>
                      <Button 
                        onClick={() => setCurrentTab("finance")} 
                        variant="outline" 
                        className="h-24 flex-col gap-2"
                      >
                        <DollarSign className="h-5 w-5" />
                        <span>Finance</span>
                      </Button>
                      <Button 
                        onClick={() => setCurrentTab("system")} 
                        variant="outline" 
                        className="h-24 flex-col gap-2"
                      >
                        <Settings className="h-5 w-5" />
                        <span>System</span>
                      </Button>
                    </div>
                  </Card>
                </div>
              )}

              {currentTab === "markets" && (
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Market Management</h2>
                  
                  <Card className="p-6 mb-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">Create New Market</h3>
                    <MarketCreationForm onSuccess={fetchOpenMarkets} />
                  </Card>

                  <Card className="p-6 mb-6 border-border/50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">Merge Duplicates</h3>
                        <p className="text-sm text-muted-foreground">Find and merge duplicate markets</p>
                      </div>
                    </div>
                    <Button 
                      onClick={mergeDuplicates}
                      disabled={merging}
                      className="w-full"
                    >
                      {merging ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Merging...
                        </>
                      ) : (
                        <>
                          <Merge className="mr-2 h-4 w-4" />
                          Merge Duplicate Markets
                        </>
                      )}
                    </Button>
                  </Card>

                  <Card className="p-6 mb-6 border-border/50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">Market Resolution</h3>
                        <p className="text-sm text-muted-foreground">Resolve open markets</p>
                      </div>
                    </div>
                    <ScrollArea className="h-96 rounded-md border">
                      <div className="p-4 space-y-3">
                        {markets.length === 0 ? (
                          <p className="text-center text-muted-foreground py-8">No markets to resolve</p>
                        ) : (
                          markets.map((market) => (
                            <div key={market.id} className="p-4 border rounded-lg bg-card">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{market.title}</h4>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Ends: {new Date(market.ends_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => setConfirmResolve({
                                      marketId: market.id,
                                      resolution: 'YES',
                                      marketTitle: market.title
                                    })}
                                    disabled={resolving === market.id}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    {resolving === market.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      'YES'
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => setConfirmResolve({
                                      marketId: market.id,
                                      resolution: 'NO',
                                      marketTitle: market.title
                                    })}
                                    disabled={resolving === market.id}
                                  >
                                    {resolving === market.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      'NO'
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </Card>

                  <Card className="p-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">Resolution History</h3>
                    <MarketResolutionHistory accessToken={adminSession.access_token} />
                  </Card>
                </div>
              )}

              {currentTab === "users" && (
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">User Management</h2>
                  <Card className="p-6 border-border/50">
                    <UsersTable accessToken={adminSession.access_token} />
                  </Card>
                </div>
              )}

              {currentTab === "finance" && (
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">Finance</h2>
                  
                  <Card className="p-6 mb-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">Financial Overview</h3>
                    <FinanceDashboard accessToken={adminSession.access_token} />
                  </Card>

                  <Card className="p-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">Audit Logs</h3>
                    <AuditLogsViewer accessToken={adminSession.access_token} />
                  </Card>
                </div>
              )}

              {currentTab === "system" && (
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-6">System Settings</h2>
                  
                  {adminUser?.role === 'OWNER' && (
                    <Card className="p-6 mb-6 border-border/50">
                      <h3 className="text-lg font-semibold mb-4">Create Admin User</h3>
                      <CreateAdminUser />
                    </Card>
                  )}

                  <Card className="p-6 border-border/50">
                    <h3 className="text-lg font-semibold mb-4">System Configuration</h3>
                    <div className="space-y-4">
                      <div className="p-4 bg-muted/30 rounded-lg border">
                        <h4 className="font-medium mb-1">Feature Flags</h4>
                        <p className="text-sm text-muted-foreground">Manage feature flags</p>
                        <Badge variant="secondary" className="mt-2">Coming Soon</Badge>
                      </div>
                      
                      <div className="p-4 bg-muted/30 rounded-lg border">
                        <h4 className="font-medium mb-1">API Configuration</h4>
                        <p className="text-sm text-muted-foreground">Configure API integrations</p>
                        <Badge variant="secondary" className="mt-2">Coming Soon</Badge>
                      </div>
                      
                      <div className="p-4 bg-muted/30 rounded-lg border">
                        <h4 className="font-medium mb-1">Email Settings</h4>
                        <p className="text-sm text-muted-foreground">Configure email templates</p>
                        <Badge variant="secondary" className="mt-2">Coming Soon</Badge>
                      </div>
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <Dialog open={!!confirmResolve} onOpenChange={() => setConfirmResolve(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Market Resolution</DialogTitle>
            <DialogDescription>
              Are you sure you want to resolve this market?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm font-medium mb-2">Market:</p>
            <p className="text-sm text-muted-foreground mb-4">{confirmResolve?.marketTitle}</p>
            <p className="text-sm font-medium mb-2">Resolution:</p>
            <Badge 
              variant={confirmResolve?.resolution === 'YES' ? 'default' : 'destructive'}
              className="text-base px-3 py-1"
            >
              {confirmResolve?.resolution}
            </Badge>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmResolve(null)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmResolve}
              className={confirmResolve?.resolution === 'YES' ? 'bg-green-600 hover:bg-green-700' : ''}
              variant={confirmResolve?.resolution === 'NO' ? 'destructive' : 'default'}
            >
              Confirm {confirmResolve?.resolution}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
