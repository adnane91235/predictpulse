import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Users, TrendingUp, Activity, DollarSign, Download, User, Globe, BarChart3 } from "lucide-react";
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

      {/* Premium Tabs Navigation */}
      <Tabs defaultValue="growth" className="space-y-8">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-2xl blur-xl -z-10" />
          <TabsList className="relative w-full bg-gradient-to-br from-card/80 to-card/50 backdrop-blur-xl border border-border/40 p-2 h-auto shadow-xl rounded-2xl grid grid-cols-5 gap-2">
            <TabsTrigger 
              value="growth" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-[1.02] data-[state=inactive]:hover:bg-muted/50"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Growth
            </TabsTrigger>
            <TabsTrigger 
              value="engagement" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-[1.02] data-[state=inactive]:hover:bg-muted/50"
            >
              <Activity className="h-4 w-4 mr-2" />
              Engagement
            </TabsTrigger>
            <TabsTrigger 
              value="retention" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-[1.02] data-[state=inactive]:hover:bg-muted/50"
            >
              <Users className="h-4 w-4 mr-2" />
              Retention
            </TabsTrigger>
            <TabsTrigger 
              value="traders" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-[1.02] data-[state=inactive]:hover:bg-muted/50"
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Top Traders
            </TabsTrigger>
            <TabsTrigger 
              value="geography" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-primary/80 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-primary/25 rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-[1.02] data-[state=inactive]:hover:bg-muted/50"
            >
              <Globe className="h-4 w-4 mr-2" />
              Geography
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="growth" className="space-y-6 animate-fade-in">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4 border-b border-border/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">Daily User Registrations</CardTitle>
                    <CardDescription className="text-xs mt-0.5">New users joining the platform daily</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-80 pt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '12px',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                      }} 
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="new_users" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="pb-4 border-b border-border/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">Cumulative User Growth</CardTitle>
                    <CardDescription className="text-xs mt-0.5">Total registered users over time</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-80 pt-6">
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
                        borderRadius: '12px',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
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

        <TabsContent value="engagement" className="space-y-6 animate-fade-in">
          <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
            <CardHeader className="border-b border-border/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">Daily Active Users vs New Registrations</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Comparing user activity and growth</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-96 pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="new_users" stroke="hsl(var(--primary))" strokeWidth={2.5} name="New Users" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="active_users" stroke="hsl(var(--chart-2))" strokeWidth={2.5} name="Active Users" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="space-y-6 animate-fade-in">
          <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
            <CardHeader className="border-b border-border/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">User Retention Cohorts</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Weekly cohorts and their retention rates</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {Object.entries(data.cohorts).map(([week, cohort]) => {
                  const week1Retained = cohort.retained['week_1'] || 0;
                  const week2Retained = cohort.retained['week_2'] || 0;
                  const week4Retained = cohort.retained['week_4'] || 0;
                  
                  return (
                    <div key={week} className="p-5 border border-border/40 rounded-xl bg-gradient-to-br from-muted/40 to-muted/20 backdrop-blur hover:shadow-md transition-all duration-300">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold text-base">{week}</span>
                        <Badge variant="outline" className="bg-primary/10 border-primary/20 px-3 py-1">
                          <Users className="h-3 w-3 mr-1" />
                          {cohort.total} users
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-3 rounded-lg bg-card/50 border border-border/30">
                          <p className="text-muted-foreground text-xs mb-1 font-medium">Week 1</p>
                          <p className="font-bold text-xl text-primary">{((week1Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                        <div className="p-3 rounded-lg bg-card/50 border border-border/30">
                          <p className="text-muted-foreground text-xs mb-1 font-medium">Week 2</p>
                          <p className="font-bold text-xl text-primary">{((week2Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                        <div className="p-3 rounded-lg bg-card/50 border border-border/30">
                          <p className="text-muted-foreground text-xs mb-1 font-medium">Week 4</p>
                          <p className="font-bold text-xl text-primary">{((week4Retained / cohort.total) * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traders" className="space-y-6 animate-fade-in">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="border-b border-border/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/10 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">Top Traders by Volume</CardTitle>
                    <CardDescription className="text-xs mt-0.5">Highest trading volumes on the platform</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {data.topTraders.slice(0, 10).map((trader, idx) => (
                    <div key={trader.user_id} className="flex items-center justify-between p-4 border border-border/30 rounded-xl bg-gradient-to-r from-muted/30 to-muted/20 hover:from-muted/50 hover:to-muted/30 transition-all duration-300 hover:shadow-md">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold text-base ${
                          idx < 3 
                            ? 'bg-gradient-to-br from-primary/20 to-primary/10 text-primary' 
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          #{idx + 1}
                        </div>
                        <Avatar className="h-10 w-10 border-2 border-border/40">
                          <AvatarImage src={trader.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/10">
                            <User className="h-5 w-5 text-primary" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-sm">{trader.username}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {trader.trades} trades
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">${trader.volume.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">volume</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300">
              <CardHeader className="border-b border-border/20">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center">
                    <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">Trade Distribution</CardTitle>
                    <CardDescription className="text-xs mt-0.5">Users by trading activity level</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="h-80 pt-6">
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

        <TabsContent value="geography" className="animate-fade-in">
          <Card className="border-border/40 shadow-xl bg-gradient-to-br from-card via-card/95 to-card/50 backdrop-blur-sm">
            <CardHeader className="border-b border-border/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">User Geographic Distribution</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Where our users are located globally</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <UserGeoMap />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
