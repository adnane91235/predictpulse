import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { 
  AreaChart, 
  Area, 
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  Cell
} from "recharts";
import { DollarSign, TrendingUp, FileText, Users, Download, TrendingDown, Activity } from "lucide-react";
import { toast } from "sonner";

interface FinanceStats {
  totalVolume: number;
  platformRevenue: number;
  resolvedMarkets: number;
  totalUsers: number;
  chartData: Array<{
    date: string;
    volume: number;
    revenue: number;
  }>;
  recentPayouts: Array<{
    id: string;
    title: string;
    resolution: string;
    created_at: string;
  }>;
}

export function EnhancedFinanceDashboard({ accessToken }: { accessToken: string }) {
  const [stats, setStats] = React.useState<FinanceStats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-finance-stats', {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      
      if (error) throw error;
      
      setStats(data);
    } catch (error) {
      console.error('Error fetching finance stats:', error);
      toast.error('Failed to load finance statistics');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!stats) return;

    const headers = ['Metric', 'Value'];
    const mainStats = [
      ['Total Volume', `$${stats.totalVolume.toFixed(2)}`],
      ['Platform Revenue', `$${stats.platformRevenue.toFixed(2)}`],
      ['Resolved Markets', stats.resolvedMarkets.toString()],
      ['Total Users', stats.totalUsers.toString()],
    ];

    const chartHeaders = ['Date', 'Volume', 'Revenue'];
    const chartData = stats.chartData.map(item => [
      item.date,
      `$${item.volume.toFixed(2)}`,
      `$${item.revenue.toFixed(2)}`
    ]);

    const csvContent = [
      '=== Financial Summary ===',
      headers.join(','),
      ...mainStats.map(row => row.join(',')),
      '',
      '=== Daily Trends (Last 30 Days) ===',
      chartHeaders.join(','),
      ...chartData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `finance_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Financial report exported to CSV');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading finance data...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">No finance data available</div>
      </div>
    );
  }

  const revenueGrowth = stats.chartData.length >= 2 ? 
    ((stats.chartData[stats.chartData.length - 1].revenue - stats.chartData[0].revenue) / stats.chartData[0].revenue * 100) : 0;

  const volumeGrowth = stats.chartData.length >= 2 ? 
    ((stats.chartData[stats.chartData.length - 1].volume - stats.chartData[0].volume) / stats.chartData[0].volume * 100) : 0;

  const weeklyData = stats.chartData.slice(-7);
  const monthlyData = stats.chartData;

  return (
    <div className="space-y-6 pb-8">
      {/* Export Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Financial Analytics</h2>
          <p className="text-muted-foreground text-sm">Track revenue, volume, and platform performance</p>
        </div>
        <Button onClick={exportToCSV} variant="outline" size="sm">
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Export Report</span>
        </Button>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trading Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalVolume.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              {volumeGrowth >= 0 ? (
                <><TrendingUp className="h-3 w-3 text-emerald-500" /> +{volumeGrowth.toFixed(1)}%</>
              ) : (
                <><TrendingDown className="h-3 w-3 text-rose-500" /> {volumeGrowth.toFixed(1)}%</>
              )} from last period
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.platformRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              {revenueGrowth >= 0 ? (
                <><TrendingUp className="h-3 w-3 text-emerald-500" /> +{revenueGrowth.toFixed(1)}%</>
              ) : (
                <><TrendingDown className="h-3 w-3 text-rose-500" /> {revenueGrowth.toFixed(1)}%</>
              )} from last period
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Markets</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resolvedMarkets}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Markets completed
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered traders
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue & Volume Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue & Volume Trends (30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <ComposedChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorVolume2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(221 83% 53%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(221 83% 53%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickFormatter={(value) => `$${value}`}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: any) => `$${value.toFixed(2)}`}
                />
                <Legend />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="volume" 
                  fill="url(#colorVolume2)"
                  stroke="hsl(221 83% 53%)"
                  strokeWidth={2}
                  name="Trading Volume"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(142 71% 45%)"
                  strokeWidth={3}
                  dot={{ fill: 'hsl(142 71% 45%)', r: 4 }}
                  name="Platform Revenue"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weekly Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: any) => `$${value.toFixed(2)}`}
                />
                <Bar dataKey="volume" fill="hsl(221 83% 53%)" radius={[8, 8, 0, 0]} name="Volume" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Revenue Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Revenue Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                  formatter={(value: any) => `$${value.toFixed(2)}`}
                />
                <Bar dataKey="revenue" radius={[8, 8, 0, 0]} name="Revenue">
                  {weeklyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(${142 + index * 10} 71% 45%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Market Resolutions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.recentPayouts.slice(0, 6).map((payout) => (
              <div key={payout.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`h-2 w-2 rounded-full ${payout.resolution === 'YES' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium line-clamp-1">{payout.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(payout.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  payout.resolution === 'YES' 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                }`}>
                  {payout.resolution}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
