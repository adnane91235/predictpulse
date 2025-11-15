import React from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  RefreshCw, 
  Loader2, 
  AlertCircle,
  TrendingUp,
  Users,
  DollarSign,
  Settings,
  BarChart3
} from "lucide-react";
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
  const [currentTab, setCurrentTab] = React.useState<"overview" | "markets" | "users" | "finance" | "system">("markets");
  const [confirmResolve, setConfirmResolve] = React.useState<{
    marketId: string;
    resolution: 'YES' | 'NO';
    marketTitle: string;
  } | null>(null);

  // Check authentication and admin role
  React.useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        toast.error("Please sign in to access the admin panel");
        navigate("/admin-login");
        return;
      }

      setAdminSession(session);

      // Verify user has admin or owner role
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
    };

    checkAdminAccess();
  }, [navigate]);

  React.useEffect(() => {
    fetchOpenMarkets();
  }, []);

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
      setLoading(false);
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
      const { data, error } = await supabase.functions.invoke('market-resolve', {
        body: { marketId, resolution },
        headers: {
          Authorization: `Bearer ${adminSession.access_token}`
        }
      });

      if (error) throw error;

      toast.success(`Market resolved to ${resolution}`, {
        description: `Paid out $${data.totalPaidOut.toFixed(2)} to ${data.winnersCount} winners. Platform earned $${data.platformCommission.toFixed(2)} (18% commission).`
      });

      // Refresh markets list
      fetchOpenMarkets();
    } catch (error) {
      console.error('Error resolving market:', error);
      toast.error('Failed to resolve market');
    } finally {
      setResolving(null);
    }
  };

  const mergeDuplicates = async () => {
    if (!adminSession) {
      toast.error("Please sign in");
      return;
    }

    setMerging(true);
    try {
      const { data, error } = await supabase.functions.invoke('merge-duplicates', {
        headers: {
          Authorization: `Bearer ${adminSession.access_token}`
        }
      });

      if (error) throw error;

      toast.success('Duplicates merged successfully', {
        description: data.message || `Merged ${data.canonicalMarketsCreated} market groups`
      });
      
      console.log('Merge results:', data);
      
      // Refresh markets list
      await fetchOpenMarkets();
    } catch (error: any) {
      console.error('Error merging duplicates:', error);
      toast.error(error.message || 'Failed to merge duplicates');
    } finally {
      setMerging(false);
    }
  };

  const handleSearch = (query: string) => {
    // Implement search functionality
    toast.info(`Searching for: ${query}`);
    // You can add filtering logic here
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-muted-foreground">Loading admin panel...</div>
      </div>
    );
  }

  if (!adminSession || !adminUser) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-xl font-bold mb-4">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">Please connect your wallet to access the admin panel.</p>
          <Button onClick={() => navigate("/")}>Go to Home</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 font-sans">
      {/* Admin Header - Sticky */}
      <AdminHeader
        currentTab={currentTab}
        onRefresh={fetchOpenMarkets}
        onMerge={mergeDuplicates}
        onSearch={handleSearch}
        merging={merging}
        refreshing={refreshing}
      />

      {/* Admin Tabs Header - Full Width, Sticky */}
      <div className="sticky top-16 z-40 w-full bg-background border-b-2">
        <Tabs value={currentTab} onValueChange={(v) => setCurrentTab(v as any)} className="w-full">
          <TabsList className="w-full h-20 grid grid-cols-5 bg-background rounded-none p-2 gap-2">
            <TabsTrigger value="overview" className="gap-3 text-lg font-semibold px-8 py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
              <BarChart3 size={24} />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="markets" className="gap-3 text-lg font-semibold px-8 py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
              <TrendingUp size={24} />
              <span>Markets</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-3 text-lg font-semibold px-8 py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
              <Users size={24} />
              <span>Users</span>
            </TabsTrigger>
            <TabsTrigger value="finance" className="gap-3 text-lg font-semibold px-8 py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
              <DollarSign size={24} />
              <span>Finance</span>
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-3 text-lg font-semibold px-8 py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">
              <Settings size={24} />
              <span>System</span>
            </TabsTrigger>
          </TabsList>

          {/* Main Content */}
          <div className="container mx-auto px-6 py-8">

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <TrendingUp className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Open Markets</p>
                    <p className="text-2xl font-bold">{markets.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <Users className="text-green-600" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold">-</p>
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <DollarSign className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Volume</p>
                    <p className="text-2xl font-bold">-</p>
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <BarChart3 className="text-purple-600" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Active Trades</p>
                    <p className="text-2xl font-bold">-</p>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Button variant="outline" className="justify-start gap-2">
                  <RefreshCw size={16} />
                  Sync Markets
                </Button>
                <Button variant="outline" className="justify-start gap-2" onClick={mergeDuplicates} disabled={merging}>
                  {merging ? <Loader2 className="animate-spin" size={16} /> : <Merge size={16} />}
                  Merge Duplicates
                </Button>
                <Button variant="outline" className="justify-start gap-2">
                  <Settings size={16} />
                  System Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Markets Tab */}
          <TabsContent value="markets" className="space-y-6">
            {/* Market Creation Section */}
            <MarketCreationForm onSuccess={fetchOpenMarkets} />

            {/* Merge Duplicates Section */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Merge className="text-primary" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Merge Duplicate Markets</h2>
                  <p className="text-sm text-muted-foreground">Consolidate similar markets into parameterized structures</p>
                </div>
              </div>
              
              <div className="bg-muted/50 p-4 rounded-lg mb-4 border border-border">
                <div className="flex gap-2">
                  <AlertCircle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-muted-foreground">
                    <strong className="text-yellow-600">Warning:</strong> This operation merges duplicate markets 
                    and creates parameterized outcomes. All positions and trades will be preserved.
                  </div>
                </div>
              </div>

              <Button 
                onClick={mergeDuplicates}
                disabled={merging}
                className="gap-2"
              >
                {merging ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Merging Markets...
                  </>
                ) : (
                  <>
                    <Merge size={16} />
                    Start Merge Process
                  </>
                )}
              </Button>
            </Card>

            {/* Market Resolution Section */}
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Market Resolution</h2>
                  <p className="text-sm text-muted-foreground">
                    Resolve markets and distribute winnings (18% platform commission)
                  </p>
                </div>
                <Button 
                  onClick={fetchOpenMarkets} 
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <RefreshCw size={14} />
                  Refresh
                </Button>
              </div>

              <ScrollArea className="h-[500px] pr-4">
                {markets.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No open markets to resolve</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {markets.map((market) => {
                      const hasEnded = new Date(market.ends_at) < new Date();
                      
                      return (
                        <div
                          key={market.id}
                          className="border rounded-lg p-5 bg-card hover:bg-accent/5 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">{market.category}</Badge>
                                {hasEnded && <Badge variant="destructive" className="text-xs">Ended</Badge>}
                                {market.dimension_key && (
                                  <Badge className="bg-primary text-primary-foreground text-xs">
                                    {market.dimension_key}
                                  </Badge>
                                )}
                              </div>
                              <h3 className="text-base font-semibold mb-2">{market.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                Ends: {new Date(market.ends_at).toLocaleDateString()} at{' '}
                                {new Date(market.ends_at).toLocaleTimeString()}
                              </p>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                onClick={() => setConfirmResolve({ marketId: market.id, resolution: 'YES', marketTitle: market.title })}
                                disabled={resolving === market.id}
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {resolving === market.id ? 'Resolving...' : 'YES'}
                              </Button>
                              <Button
                                onClick={() => setConfirmResolve({ marketId: market.id, resolution: 'NO', marketTitle: market.title })}
                                disabled={resolving === market.id}
                                size="sm"
                                variant="destructive"
                              >
                                {resolving === market.id ? 'Resolving...' : 'NO'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </Card>

            {/* Market Resolution History */}
            {adminSession && <MarketResolutionHistory accessToken={adminSession.access_token} />}
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Users className="text-green-600" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">User Management</h2>
                  <p className="text-sm text-muted-foreground">Manage users, roles, bans, and balances</p>
                </div>
              </div>
              <UsersTable accessToken={adminSession.access_token} />
            </Card>
          </TabsContent>

          {/* Finance Tab */}
          <TabsContent value="finance" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <DollarSign className="text-blue-600" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Financial Overview</h2>
                  <p className="text-sm text-muted-foreground">Track revenue, payouts, and platform earnings</p>
                </div>
              </div>
              <FinanceDashboard accessToken={adminSession.access_token} />
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <DollarSign className="text-blue-600" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Audit Logs</h2>
                  <p className="text-sm text-muted-foreground">View detailed system activity and admin actions</p>
                </div>
              </div>
              <AuditLogsViewer accessToken={adminSession.access_token} />
            </Card>
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system" className="space-y-6">
            {adminUser?.role === 'OWNER' && (
              <CreateAdminUser />
            )}
            
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Settings className="text-purple-600" size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">System Configuration</h2>
                  <p className="text-sm text-muted-foreground">Manage feature flags, settings, and integrations</p>
                </div>
              </div>
              <p className="text-muted-foreground">System settings and feature flags coming soon...</p>
            </Card>
          </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={!!confirmResolve} onOpenChange={(open) => { if (!open) setConfirmResolve(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Market Resolution</DialogTitle>
            <DialogDescription>
              Are you sure you want to resolve this market as <strong className="text-foreground">{confirmResolve?.resolution}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-2">Market:</p>
            <p className="text-sm font-medium">{confirmResolve?.marketTitle}</p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmResolve(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmResolve}
              className={confirmResolve?.resolution === 'YES' ? 'bg-green-600 hover:bg-green-700' : ''}
              variant={confirmResolve?.resolution === 'NO' ? 'destructive' : 'default'}
            >
              Resolve as {confirmResolve?.resolution}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
