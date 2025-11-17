import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Users, TrendingUp, Activity, DollarSign, Download, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserGeoMap } from "./UserGeoMap";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts";

interface AnalyticsData {
  userGrowth: Array<{ date: string; new_users: number; active_users: number }>;
  totalUsers: number;
  avgTradesPerUser: number;
  avgVolumePerUser: number;
  cohorts: { [key: string]: { total: number; retained: { [key: string]: number } } };
  topTraders: Array<{
    user_id: string;
    username: string;
    avatar_url: string | null;
    volume: number;
    trades: number;
  }>;
  tradeDistribution: { [key: string]: number };
}

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export function UserAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-user-analytics`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch analytics');
      const analytics = await response.json();
      setData(analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    if (!data) return;
    const csv = JSON.stringify(data, null, 2);
    const blob = new Blob([csv], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `user-analytics-${new Date().toISOString()}.json`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!data) return null;

  const distributionData = Object.entries(data.tradeDistribution).map(([range, count]) => ({
    range,
    count,
  }));

  const cumulativeGrowth = data.userGrowth.reduce((acc, day, idx) => {
    const prev = idx > 0 ? acc[idx - 1].total : 0;
    acc.push({ date: day.date, total: prev + day.new_users });
    return acc;
  }, [] as Array<{ date: string; total: number }>);

  const retentionRate = data.totalUsers > 0 
    ? ((data.userGrowth[data.userGrowth.length - 1]?.active_users || 0) / data.totalUsers * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-8">
      {/* Premium Header */}
      <div className="flex justify-between items-center">
        <Button onClick={exportData} variant="outline" size="sm" className="rounded-xl">
          <Download className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </div>

      {/* Premium Key Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-primary/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{data.totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
              Registered accounts
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-green-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl group-hover:bg-green-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Trades/User</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-green-600/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{data.avgTradesPerUser.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1.5">Per user average</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-orange-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Volume/User</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">${data.avgVolumePerUser.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1.5">Per user trading volume</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-border/40 bg-gradient-to-br from-card via-card to-purple-500/5 backdrop-blur shadow-lg hover:shadow-xl transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Retention Rate</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{retentionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1.5">Last 24h active</p>
          </CardContent>
        </Card>
      </div>

      {/* Premium Tabs */}
      <Tabs defaultValue="growth" className="space-y-6">
        <TabsList className="bg-muted/30 p-1.5 h-auto backdrop-blur">
          <TabsTrigger value="growth" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-5 py-2">Growth</TabsTrigger>
          <TabsTrigger value="engagement" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-5 py-2">Engagement</TabsTrigger>
          <TabsTrigger value="retention" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-5 py-2">Retention</TabsTrigger>
          <TabsTrigger value="traders" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-5 py-2">Top Traders</TabsTrigger>
          <TabsTrigger value="geography" className="data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg px-5 py-2">Geography</TabsTrigger>
        </TabsList>

        <TabsContent value="growth" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">Daily User Registrations</CardTitle>
                <CardDescription className="text-xs">New users joining the platform daily</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="new_users" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">Cumulative User Growth</CardTitle>
                <CardDescription className="text-xs">Total registered users over time</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cumulativeGrowth}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Daily Active Users vs New Registrations</CardTitle>
              <CardDescription>Comparing user activity and growth</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="new_users" stroke="hsl(var(--primary))" strokeWidth={2} name="New Users" />
                  <Line type="monotone" dataKey="active_users" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Active Users" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="space-y-6">
          <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>User Retention Cohorts</CardTitle>
              <CardDescription>Weekly cohorts and their retention rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(data.cohorts).map(([week, cohort]) => {
                  const week1Retained = cohort.retained['week_1'] || 0;
                  const week2Retained = cohort.retained['week_2'] || 0;
                  const week4Retained = cohort.retained['week_4'] || 0;
                  
                  return (
                    <div key={week} className="p-4 border rounded-lg bg-muted/30">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{week}</span>
                        <Badge variant="outline">{cohort.total} users</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs">Week 1</p>
                          <p className="font-semibold">{((week1Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Week 2</p>
                          <p className="font-semibold">{((week2Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Week 4</p>
                          <p className="font-semibold">{((week4Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traders" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Top Traders by Volume</CardTitle>
                <CardDescription>Highest trading volumes on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.topTraders.slice(0, 10).map((trader, idx) => (
                    <div key={trader.user_id} className="flex items-center justify-between p-3 border rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          #{idx + 1}
                        </div>
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={trader.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/20">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{trader.username}</p>
                          <p className="text-xs text-muted-foreground">{trader.trades} trades</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${trader.volume.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Trade Distribution</CardTitle>
                <CardDescription>Users by trading activity level</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="count"
                      nameKey="range"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="geography">
          <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>User Geographic Distribution</CardTitle>
              <CardDescription>Where our users are located globally</CardDescription>
            </CardHeader>
            <CardContent>
              <UserGeoMap />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
