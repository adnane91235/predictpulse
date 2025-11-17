import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Activity,
  BarChart3,
  Flame
} from 'lucide-react';
import { useRealtimeUsers } from '@/hooks/useRealtimeUsers';
import { useRealtimeMarkets } from '@/hooks/useRealtimeMarkets';
import { LiveActivityFeed } from '../LiveActivityFeed';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useState } from 'react';

const volumeData = [
  { time: '6h ago', volume: 185000 },
  { time: '5h ago', volume: 215000 },
  { time: '4h ago', volume: 198000 },
  { time: '3h ago', volume: 245000 },
  { time: '2h ago', volume: 280000 },
  { time: '1h ago', volume: 320000 },
  { time: 'Now', volume: 365000 },
];

const usersData = [
  { time: '6h ago', users: 3200 },
  { time: '5h ago', users: 3800 },
  { time: '4h ago', users: 4200 },
  { time: '3h ago', users: 5100 },
  { time: '2h ago', users: 5800 },
  { time: '1h ago', users: 6500 },
  { time: 'Now', users: 7200 },
];

const categoryData = [
  { name: 'Politics', value: 35, color: 'hsl(var(--chart-1))' },
  { name: 'Crypto', value: 25, color: 'hsl(var(--chart-2))' },
  { name: 'Sports', value: 20, color: 'hsl(var(--chart-3))' },
  { name: 'Economy', value: 15, color: 'hsl(var(--chart-4))' },
  { name: 'Other', value: 5, color: 'hsl(var(--chart-5))' },
];

const topMarkets = [
  { name: '2024 Election', oi: 450000 },
  { name: 'BTC $100K', oi: 320000 },
  { name: 'Super Bowl', oi: 280000 },
  { name: 'Fed Rate', oi: 210000 },
  { name: 'ETH Merge', oi: 185000 },
  { name: 'Oil Prices', oi: 165000 },
  { name: 'Gold Rally', oi: 145000 },
  { name: 'Tech Stocks', oi: 125000 },
];

const topTraders = [
  { name: '@whale_trader', pnl: 85000 },
  { name: '@crypto_king', pnl: 78000 },
  { name: '@market_maker', pnl: 72000 },
  { name: '@day_trader', pnl: 65000 },
  { name: '@prediction_pro', pnl: 58000 },
];

const heatmapData = [
  { hour: '12AM', mon: 12, tue: 15, wed: 18, thu: 22, fri: 28, sat: 32, sun: 25 },
  { hour: '4AM', mon: 8, tue: 10, wed: 12, thu: 15, fri: 18, sat: 20, sun: 15 },
  { hour: '8AM', mon: 25, tue: 28, wed: 32, thu: 35, fri: 40, sat: 38, sun: 30 },
  { hour: '12PM', mon: 45, tue: 48, wed: 52, thu: 55, fri: 58, sat: 60, sun: 50 },
  { hour: '4PM', mon: 55, tue: 58, wed: 62, thu: 65, fri: 70, sat: 68, sun: 60 },
  { hour: '8PM', mon: 38, tue: 42, wed: 45, thu: 48, fri: 52, sat: 55, sun: 48 },
];

export function OverviewPage() {
  const { stats: userStats, loading: loadingUsers } = useRealtimeUsers();
  const { stats: marketStats, loading: loadingMarkets } = useRealtimeMarkets();
  const [volumeRange, setVolumeRange] = useState<'1h' | '24h' | '7d'>('1h');
  const [usersRange, setUsersRange] = useState<'1h' | '24h' | '7d'>('1h');


  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Dashboard Overview</h1>
          <p className="text-sm text-muted-foreground">Real-time platform analytics and metrics</p>
        </div>
        <Badge variant="default" className="text-xs h-6 gap-1 animate-pulse">
          <Activity className="w-3 h-3" />
          Live Updates
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-chart-1/20 to-transparent border-white/5 backdrop-blur-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold mt-1">$2.4M</p>
                <p className="text-xs text-chart-1 mt-1">+12.5% from last week</p>
              </div>
              <div className="p-3 rounded-full bg-chart-1/20">
                <DollarSign className="w-5 h-5 text-chart-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-2/20 to-transparent border-white/5 backdrop-blur-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold mt-1">
                  {loadingUsers ? '...' : userStats.activeUsers.toLocaleString()}
                </p>
                <p className="text-xs text-chart-2 mt-1">
                  {loadingUsers ? '...' : `${userStats.newUsersToday} new today`}
                </p>
              </div>
              <div className="p-3 rounded-full bg-chart-2/20">
                <Users className="w-5 h-5 text-chart-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-3/20 to-transparent border-white/5 backdrop-blur-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open Markets</p>
                <p className="text-2xl font-bold mt-1">
                  {loadingMarkets ? '...' : marketStats.openMarkets}
                </p>
                <p className="text-xs text-chart-3 mt-1">
                  {loadingMarkets ? '...' : `${marketStats.resolvedToday} resolved today`}
                </p>
              </div>
              <div className="p-3 rounded-full bg-chart-3/20">
                <BarChart3 className="w-5 h-5 text-chart-3" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-4/20 to-transparent border-white/5 backdrop-blur-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Markets</p>
                <p className="text-2xl font-bold mt-1">
                  {loadingMarkets ? '...' : marketStats.totalMarkets}
                </p>
                <p className="text-xs text-chart-4 mt-1">
                  {loadingUsers ? '...' : `${userStats.totalUsers} total users`}
                </p>
              </div>
              <div className="p-3 rounded-full bg-chart-4/20">
                <Activity className="w-5 h-5 text-chart-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Volume Chart */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Volume Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.1} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="hsl(var(--chart-1))" 
                  fill="url(#volumeGradient)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-[10px] text-muted-foreground">1 Hour</div>
              <ToggleGroup
                type="single"
                value={volumeRange}
                onValueChange={(v) => v && setVolumeRange(v as '1h' | '24h' | '7d')}
                className="h-7 rounded-md bg-black/20 border border-white/5 px-1"
              >
                <ToggleGroupItem value="1h" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  1 Hour
                </ToggleGroupItem>
                <ToggleGroupItem value="24h" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  24 Hours
                </ToggleGroupItem>
                <ToggleGroupItem value="7d" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  7 Days
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </CardContent>
        </Card>

        {/* Active Users Chart */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Active Users Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={usersData}>
                <defs>
                  <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.1} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="hsl(var(--chart-2))" 
                  fill="url(#usersGradient)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-[10px] text-muted-foreground">1 Hour</div>
              <ToggleGroup
                type="single"
                value={usersRange}
                onValueChange={(v) => v && setUsersRange(v as '1h' | '24h' | '7d')}
                className="h-7 rounded-md bg-black/20 border border-white/5 px-1"
              >
                <ToggleGroupItem value="1h" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  1 Hour
                </ToggleGroupItem>
                <ToggleGroupItem value="24h" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  24 Hours
                </ToggleGroupItem>
                <ToggleGroupItem value="7d" className="h-5 text-[11px] data-[state=on]:bg-primary/20">
                  7 Days
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </CardContent>
        </Card>

        {/* Live Activity Feed */}
        <LiveActivityFeed />
      </div>

      {/* Secondary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Category Share */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Category Share</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top 10 Markets by OI */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Top 10 Markets by OI</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topMarkets} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.1} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={10} width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Bar dataKey="oi" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Top Traders by P&L */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-chart-1" />
              Top Traders by P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topTraders.map((trader, index) => (
                <div key={trader.name} className="flex items-center justify-between p-2 rounded-lg bg-black/20">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-chart-1 to-chart-2 text-xs font-bold">
                      {index + 1}
                    </div>
                    <span className="text-sm font-medium">{trader.name}</span>
                  </div>
                  <span className="text-sm font-bold text-chart-1">
                    ${(trader.pnl / 1000).toFixed(1)}K
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trade Velocity Heatmap */}
        <Card className="bg-card/30 backdrop-blur-md border-white/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Trade Velocity Heatmap</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={heatmapData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.1} />
                <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Bar dataKey="mon" stackId="a" fill="hsl(var(--chart-1))" />
                <Bar dataKey="tue" stackId="a" fill="hsl(var(--chart-2))" />
                <Bar dataKey="wed" stackId="a" fill="hsl(var(--chart-3))" />
                <Bar dataKey="thu" stackId="a" fill="hsl(var(--chart-4))" />
                <Bar dataKey="fri" stackId="a" fill="hsl(var(--chart-5))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* System Health Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { label: 'API Latency', value: '45ms', status: 'good' },
          { label: 'DB Query Time', value: '12ms', status: 'good' },
          { label: 'Error Rate', value: '0.02%', status: 'good' },
          { label: 'Uptime', value: '99.98%', status: 'good' },
        ].map((metric) => (
          <Card key={metric.label} className="bg-card/30 backdrop-blur-md border-white/5">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{metric.label}</p>
                  <p className="text-lg font-bold mt-0.5">{metric.value}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-chart-1 animate-pulse" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
