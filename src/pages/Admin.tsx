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
  BarChart3,
  ChevronRight
} from "lucide-react";
import AdminTopbar from "@/components/admin/AdminTopbar";
import { UsersTable } from "@/components/admin/UsersTable";
import { UserAnalytics } from "@/components/admin/UserAnalytics";
import { FinanceDashboard } from "@/components/admin/FinanceDashboard";
import { AuditLogsViewer } from "@/components/admin/AuditLogsViewer";
import { MarketCreationForm } from "@/components/admin/MarketCreationForm";
import { CreateAdminUser } from "@/components/admin/CreateAdminUser";
import { MarketResolutionHistory } from "@/components/admin/MarketResolutionHistory";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { MarketAnalytics } from "@/components/admin/MarketAnalytics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BannersManager } from "@/components/admin/BannersManager";
import { DisputesManager } from "@/components/admin/DisputesManager";
import { SystemSettings } from "@/components/admin/SystemSettings";
import { BalanceAdjustments } from "@/components/admin/BalanceAdjustments";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { PageTransition } from "@/components/admin/PageTransition";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";

export default function Admin() {
  const navigate = useNavigate();
  const [adminSession, setAdminSession] = React.useState<any>(null);
  const [adminUser, setAdminUser] = React.useState<any>(null);
  const [markets, setMarkets] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [resolving, setResolving] = React.useState<string | null>(null);
  const [merging, setMerging] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [currentTab, setCurrentTab] = React.useState<"overview" | "markets" | "users" | "analytics" | "finance" | "cms" | "disputes" | "system">("overview");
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
    <div className="min-h-screen flex w-full bg-background">
      {/* Permanent Sidebar */}
      <AdminSidebar
        activeTab={currentTab}
        onSelectTab={setCurrentTab}
      />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <AdminTopbar
          onToggleSidebar={() => {}}
          onSearch={(q) => {
            console.log("Search query:", q);
          }}
          onCreateMarket={() => {
            setCurrentTab("markets");
          }}
          onCreateBanner={() => {
            setCurrentTab("cms");
          }}
          onCreateFlag={() => {
            setCurrentTab("system");
          }}
          onThemeToggle={() => {
            const html = document.documentElement;
            html.classList.toggle("dark");
          }}
          onSignOut={async () => {
            await supabase.auth.signOut();
            navigate("/admin-login");
          }}
          goProfile={() => {
            console.log("Go to profile");
          }}
          goSettings={() => {
            setCurrentTab("system");
          }}
          userName={adminUser?.username || "Admin"}
          userRole={adminUser?.role || "ADMIN"}
          networkLabel="Production"
        />

        {/* Breadcrumb Navigation */}
        <div className="border-b border-border/40 bg-gradient-to-r from-background via-background to-background/95 backdrop-blur-sm">
          <div className="container mx-auto px-8 py-4 max-w-[1800px]">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink 
                    onClick={() => setCurrentTab("overview")}
                    className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Admin
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-medium text-foreground">
                    {currentTab === "overview" && "Overview"}
                    {currentTab === "markets" && "Market Management"}
                    {currentTab === "users" && "User Management"}
                    {currentTab === "analytics" && "User Analytics"}
                    {currentTab === "finance" && "Finance Dashboard"}
                    {currentTab === "cms" && "Content Management"}
                    {currentTab === "disputes" && "Disputes Management"}
                    {currentTab === "system" && "System Settings"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-background via-background to-muted/5">
          <div className="container mx-auto p-8 space-y-8 max-w-[1800px]">
              {currentTab === "overview" && adminSession && (
                <PageTransition key="overview">
                  <AdminOverview accessToken={adminSession.access_token} />
                </PageTransition>
              )}

              {currentTab === "markets" && (
                <PageTransition key="markets">
                  <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">Market Management</h2>
                      <p className="text-sm text-muted-foreground mt-1">Create, manage, and resolve prediction markets</p>
                    </div>
                  </div>
                  
                  <Card className="p-6 border-border/20 shadow-lg">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-foreground">Create New Market</h3>
                        <p className="text-xs text-muted-foreground">Add a new prediction market to the platform</p>
                      </div>
                    </div>
                    <MarketCreationForm onSuccess={fetchOpenMarkets} />
                  </Card>

                  <Card className="p-6 border-border/20 shadow-lg">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/10 flex items-center justify-center">
                        <Merge className="h-5 w-5 text-orange-500" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-foreground">Merge Duplicates</h3>
                        <p className="text-xs text-muted-foreground">Find and consolidate duplicate markets</p>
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

                  <Card className="p-5 border-border/20">
                    <div className="mb-4">
                      <h3 className="text-base font-semibold text-foreground">Market Resolution</h3>
                      <p className="text-xs text-muted-foreground mt-1">Resolve open markets</p>
                    </div>
                    <ScrollArea className="h-96 rounded-lg border border-border/20 bg-muted/20">
                      <div className="p-4 space-y-2">
                        {markets.length === 0 ? (
                          <p className="text-center text-muted-foreground py-8">No markets to resolve</p>
                        ) : (
                          markets.map((market) => (
                            <div key={market.id} className="p-3 border border-border/20 rounded-lg bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-colors">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm text-foreground">{market.title}</h4>
                                  <p className="text-[11px] text-muted-foreground mt-1">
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

                  <Card className="p-5 border-border/20">
                    <h3 className="text-base font-semibold mb-4 text-foreground">Resolution History</h3>
                    <MarketResolutionHistory accessToken={adminSession.access_token} />
                  </Card>
                  </div>
                </PageTransition>
              )}

              {currentTab === "users" && (
                <PageTransition key="users">
                  <div className="space-y-8">
                  {/* Modern Header */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 border border-primary/20">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/25">
                            <Users className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <div>
                            <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                              User Management
                            </h2>
                            <p className="text-muted-foreground mt-1">Comprehensive analytics and user administration</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Premium Tabs */}
                  <Tabs defaultValue="analytics" className="w-full">
                    <TabsList className="bg-muted/30 p-1.5 h-auto">
                      <TabsTrigger value="analytics" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-6 py-2.5">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Analytics
                      </TabsTrigger>
                      <TabsTrigger value="list" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-6 py-2.5">
                        <Users className="h-4 w-4 mr-2" />
                        User List
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="analytics" className="mt-8">
                      <UserAnalytics />
                    </TabsContent>
                    <TabsContent value="list" className="mt-8">
                      <UsersTable accessToken={adminSession.access_token} />
                    </TabsContent>
                  </Tabs>
                  </div>
                </PageTransition>
              )}

              {currentTab === "analytics" && adminSession && (
                <PageTransition key="analytics">
                  <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Market Analytics</h2>
                    <p className="text-sm text-muted-foreground mt-1">Deep insights into market performance and trends</p>
                  </div>
                  <MarketAnalytics accessToken={adminSession.access_token} />
                  </div>
                </PageTransition>
              )}

              {currentTab === "finance" && adminSession && (
                <PageTransition key="finance">
                  <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-foreground tracking-tight">Finance Dashboard</h2>
                    <p className="text-sm text-muted-foreground mt-1">Monitor platform financials and transaction flows</p>
                  </div>
                  
                  <Card className="p-6 mb-6 border-border/20 shadow-lg">
                    <FinanceDashboard accessToken={adminSession.access_token} />
                  </Card>

                  <Card className="p-5 border-border/20">
                    <h3 className="text-base font-semibold mb-4 text-foreground">Audit Logs</h3>
                    <AuditLogsViewer accessToken={adminSession.access_token} />
                  </Card>
                  </div>
                </PageTransition>
              )}

              {currentTab === "cms" && (
                <PageTransition key="cms">
                  <div>
                  <h2 className="text-xl font-semibold text-foreground mb-4">CMS & Announcements</h2>
                  
                  <Card className="p-5 border-border/20">
                    <BannersManager />
                  </Card>
                  </div>
                </PageTransition>
              )}

              {currentTab === "disputes" && (
                <PageTransition key="disputes">
                  <div>
                  <h2 className="text-xl font-semibold text-foreground mb-4">Market Disputes</h2>
                  
                  <Card className="p-5 border-border/20">
                    <DisputesManager />
                  </Card>
                  </div>
                </PageTransition>
              )}

              {currentTab === "system" && (
                <PageTransition key="system">
                  <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-foreground mb-4">System Administration</h2>
                  
                  <Card className="p-5 border-border/20">
                    <h3 className="text-base font-semibold mb-4 text-foreground">System Settings</h3>
                    <SystemSettings />
                  </Card>

                  <Card className="p-5 border-border/20">
                    <h3 className="text-base font-semibold mb-4 text-foreground">Balance Adjustments</h3>
                    <BalanceAdjustments />
                  </Card>
                  
                  {adminUser?.role === 'OWNER' && (
                    <Card className="p-5 border-border/20">
                      <h3 className="text-base font-semibold mb-4 text-foreground">Create Admin User</h3>
                      <CreateAdminUser />
                    </Card>
                  )}

                  <Card className="p-5 border-border/20">
                    <h3 className="text-base font-semibold mb-4 text-foreground">Audit Logs</h3>
                    <AuditLogsViewer accessToken={adminSession.access_token} />
                  </Card>
                </div>
              </PageTransition>
              )}
        </div>
      </main>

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
      </div>
    </div>
  );
}
