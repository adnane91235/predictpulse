import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "./StatCard";
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  BarChart3,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadialBarChart,
  RadialBar
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

export function AdminOverview({ accessToken }: { accessToken: string }) {
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [lastUpdated, setLastUpdated] = React.useState<Date>(new Date());

  React.useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-finance-stats', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (error) throw error;
      setStats(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse">Loading dashboard...</div>;
  }

  const volumeData = stats?.chartData?.slice(-7) || [];
  const categoryData = [
    { name: 'Politics', value: 35, color: 'hsl(var(--chart-1))' },
    { name: 'Sports', value: 25, color: 'hsl(var(--chart-2))' },
    { name: 'Crypto', value: 20, color: 'hsl(var(--chart-3))' },
    { name: 'Economics', value: 15, color: 'hsl(var(--chart-4))' },
    { name: 'Other', value: 5, color: 'hsl(var(--chart-5))' }
  ];

  const activityData = [
    { hour: '00:00', trades: 45, users: 12 },
    { hour: '04:00', trades: 23, users: 8 },
    { hour: '08:00', trades: 89, users: 34 },
    { hour: '12:00', trades: 145, users: 67 },
    { hour: '16:00', trades: 167, users: 89 },
    { hour: '20:00', trades: 134, users: 56 },
  ];

  const radialData = [
    { name: 'Active', value: 85, fill: 'hsl(142 71% 45%)' },
    { name: 'Inactive', value: 15, fill: 'hsl(var(--muted))' }
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground mt-1.5">Monitor your platform's key performance metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={fetchStats}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-muted/30 hover:bg-muted/50 text-foreground border border-border rounded-xl transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
        {/* Trading Volume Chart */}
        <Card className="border-border/20 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                Trading Analytics
              </CardTitle>
              <span className="text-xs text-muted-foreground">{formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
            </div>
            <div className="text-xs text-muted-foreground ml-10">Last 7 days performance</div>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(142 71% 45%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorVolume)"
                  name="Volume"
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(142 71% 45%)" 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)"
                  name="Revenue"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* System Health Radial */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">System Health</CardTitle>
              <span className="text-xs text-muted-foreground">{formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
            </div>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-2">
            <ResponsiveContainer width="100%" height={180}>
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="60%" 
                outerRadius="100%" 
                barSize={20}
                data={radialData}
              >
                <RadialBar
                  background
                  dataKey="value"
                  cornerRadius={10}
                />
                <text 
                  x="50%" 
                  y="50%" 
                  textAnchor="middle" 
                  dominantBaseline="middle" 
                  className="text-3xl font-bold"
                  fill="hsl(var(--foreground))"
                >
                  {radialData[0].value}%
                </text>
                <text 
                  x="50%" 
                  y="60%" 
                  textAnchor="middle" 
                  className="text-sm"
                  fill="hsl(var(--muted-foreground))"
                >
                  Uptime
                </text>
              </RadialBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Second Row of Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Activity Chart */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">User Activity (24h)</CardTitle>
              <span className="text-xs text-muted-foreground">{formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="trades" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} name="Trades" />
                <Bar dataKey="users" fill="hsl(142 71% 45%)" radius={[8, 8, 0, 0]} name="Active Users" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Market Categories</CardTitle>
              <span className="text-xs text-muted-foreground">{formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
            </div>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-2">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="hsl(var(--primary))"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Resolutions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Market Resolutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recentPayouts?.slice(0, 5).map((payout: any) => (
                <div key={payout.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full ${payout.resolution === 'YES' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <div>
                      <p className="text-sm font-medium line-clamp-1">{payout.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(payout.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    payout.resolution === 'YES' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                    'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                  }`}>
                    {payout.resolution}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">All Systems Operational</p>
                  <p className="text-xs text-muted-foreground">Last checked: 2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
                <Activity className="h-5 w-5 text-blue-600 dark:text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">High Trading Activity</p>
                  <p className="text-xs text-muted-foreground">167 trades in last hour</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/10 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Pending Market Reviews</p>
                  <p className="text-xs text-muted-foreground">3 markets awaiting resolution</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Markets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Market</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Volume</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Traders</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Trend</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {['Bitcoin $100K by 2025', 'US Elections 2024', 'AI AGI by 2030', 'Ethereum ETF Approval'].map((market, idx) => (
                  <tr key={idx} className="border-b border-border last:border-0">
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium">{market}</p>
                      <p className="text-xs text-muted-foreground">Crypto</p>
                    </td>
                    <td className="py-3 px-4 text-sm">${(Math.random() * 50000 + 10000).toFixed(0)}</td>
                    <td className="py-3 px-4 text-sm">{Math.floor(Math.random() * 500 + 100)}</td>
                    <td className="py-3 px-4">
                      <svg width="60" height="24" className="text-emerald-500">
                        <polyline
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          points={[0.2, 0.5, 0.4, 0.6, 0.8, 0.9].map((val, i) => 
                            `${(i / 5) * 60},${24 - (val * 20)}`
                          ).join(' ')}
                        />
                      </svg>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        ${(Math.random() * 100000 + 50000).toFixed(0)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
