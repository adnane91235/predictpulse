import { useState, useEffect } from 'react';
import { StatCard } from '../StatCard';
import { ChartCard } from '../ChartCard';
import { LiveActivityFeed } from '../LiveActivityFeed';
import { TrendingUp, Users, DollarSign, Activity, TrendingDown } from 'lucide-react';
import { useRealtimeUsers } from '@/hooks/useRealtimeUsers';
import { useRealtimeMarkets } from '@/hooks/useRealtimeMarkets';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

// Mock data for charts
const volumeData = [
  { time: '1h', value: 2.1 },
  { time: '2h', value: 3.8 },
  { time: '3h', value: 2.9 },
  { time: '4h', value: 4.2 },
  { time: '5h', value: 5.1 },
  { time: '6h', value: 4.8 },
  { time: '7h', value: 6.2 },
  { time: '8h', value: 7.8 },
  { time: '9h', value: 9.2 },
];

const usersData = [
  { time: '1h', users: 12 },
  { time: '2h', users: 19 },
  { time: '3h', users: 25 },
  { time: '4h', users: 31 },
  { time: '5h', users: 42 },
  { time: '6h', users: 55 },
  { time: '7h', users: 68 },
  { time: '8h', users: 78 },
];

const categoryData = [
  { name: 'Q4 2024', value: 137.03, color: '#A78BFA' },
  { name: 'Pictures', value: 25.95, color: '#F472B6' },
  { name: 'Group', value: 54.65, color: '#FB923C' },
  { name: 'Bullpen', value: 22.37, color: '#FBBF24' },
  { name: 'Sports', value: 22.39, color: '#16C784' },
];

const topMarketsDataDefault = [
  { name: 'Loading...', value: 0, color: '#A78BFA' },
];

const topTradersDataDefault = [
  { name: 'Loading...', trades: 0, color: '#16C784' },
];

const velocityData = [
  { period: 'Hour', value: 0.2 },
  { period: 'Day', value: 0.3 },
  { period: 'Week', value: 0.4 },
  { period: 'Year', value: 0.5 },
];

// Chart data for stat cards
const volumeChartData = [
  { value: 6.8 }, { value: 7.2 }, { value: 6.5 }, { value: 7.8 }, 
  { value: 8.1 }, { value: 8.9 }, { value: 9.2 }
];

const usersChartData = [
  { value: 45 }, { value: 52 }, { value: 48 }, { value: 65 }, 
  { value: 72 }, { value: 78 }, { value: 85 }
];

const marketsChartData = [
  { value: 12 }, { value: 15 }, { value: 14 }, { value: 18 }, 
  { value: 22 }, { value: 25 }, { value: 28 }
];

const totalMarketsChartData = [
  { value: 102 }, { value: 108 }, { value: 115 }, { value: 125 }, 
  { value: 138 }, { value: 145 }, { value: 152 }
];

export function OverviewPage() {
  const [volumeRange, setVolumeRange] = useState('24h');
  const [usersRange, setUsersRange] = useState('24h');
  const [topMarketsData, setTopMarketsData] = useState(topMarketsDataDefault);
  const [isLoadingTopMarkets, setIsLoadingTopMarkets] = useState(true);
  
  const [volumeData, setVolumeData] = useState(volumeChartData);
  const [totalVolume, setTotalVolume] = useState('$9.23M');
  const [openMarketsData, setOpenMarketsData] = useState(marketsChartData);
  const [totalMarketsData, setTotalMarketsData] = useState(totalMarketsChartData);
  const [topTradersData, setTopTradersData] = useState(topTradersDataDefault);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  
  const { stats: userStats } = useRealtimeUsers();
  const { stats: marketStats } = useRealtimeMarkets();

  useEffect(() => {
    const fetchAllStats = async () => {
      try {
        setIsLoadingStats(true);
        
        // Fetch volume stats
        const volumeResponse = await supabase.functions.invoke('admin-volume-stats');
        if (volumeResponse.data?.volumeData) {
          setVolumeData(volumeResponse.data.volumeData);
          setTotalVolume(`$${(Number(volumeResponse.data.totalVolume) / 1000000).toFixed(2)}M`);
        }
        
        // Fetch markets stats
        const marketsResponse = await supabase.functions.invoke('admin-markets-stats');
        if (marketsResponse.data?.openMarketsData) {
          setOpenMarketsData(marketsResponse.data.openMarketsData);
          setTotalMarketsData(marketsResponse.data.totalMarketsData);
        }
        
        // Fetch top traders
        const tradersResponse = await supabase.functions.invoke('admin-top-traders');
        if (tradersResponse.data?.traders && tradersResponse.data.traders.length > 0) {
          setTopTradersData(tradersResponse.data.traders);
          console.log('Top traders loaded:', tradersResponse.data.traders.length);
        }
        
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchAllStats();
  }, []);

  useEffect(() => {
    const fetchTopMarkets = async () => {
      try {
        setIsLoadingTopMarkets(true);
        console.log('Fetching top markets data...');
        
        const { data, error } = await supabase.functions.invoke('admin-top-markets');
        
        if (error) {
          console.error('Error fetching top markets:', error);
          return;
        }
        
        if (data?.markets && data.markets.length > 0) {
          setTopMarketsData(data.markets);
          console.log('Top markets loaded:', data.markets.length);
        }
      } catch (error) {
        console.error('Error in fetchTopMarkets:', error);
      } finally {
        setIsLoadingTopMarkets(false);
      }
    };

    fetchTopMarkets();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Volume"
          value={totalVolume}
          icon={DollarSign}
          chartData={volumeData}
        />
        <StatCard
          title="Active Users"
          value={userStats.activeUsers.toLocaleString()}
          icon={Users}
          chartData={usersChartData}
        />
        <StatCard
          title="Open Markets"
          value={marketStats.openMarkets}
          icon={TrendingUp}
          chartData={openMarketsData.map(d => ({ value: d.value }))}
        />
        <StatCard
          title="Total Markets"
          value={marketStats.totalMarkets}
          icon={Activity}
          chartData={totalMarketsData.map(d => ({ value: d.value }))}
        />
      </div>

      {/* Charts Grid */}
      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.2
            }
          }
        }}
      >
        {/* Volume Over Time */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Volume Over Time"
          value="$9.23M"
          change="+15.3%"
          timeRange={volumeRange}
          onTimeRangeChange={setVolumeRange}
        >
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={volumeData}>
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="hsl(var(--primary))" 
                fill="url(#volumeGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
        </motion.div>

        {/* Active Users Over Time */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Active Users Over Time"
          value="78.15M"
          change="+9.2%"
          timeRange={usersRange}
          onTimeRangeChange={setUsersRange}
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={usersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="users" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--accent))', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        </motion.div>

        {/* Open Markets Over Time */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
            title="Open Markets Trend"
            value={marketStats.openMarkets.toString()}
            timeRange="24h"
            onTimeRangeChange={() => {}}
          >
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={openMarketsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
                <XAxis 
                  dataKey="time" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#16C784" 
                  strokeWidth={2}
                  dot={{ fill: '#16C784', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </motion.div>

        {/* Total Markets Over Time */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
            title="Total Markets Growth"
            value={marketStats.totalMarkets.toString()}
            timeRange="24h"
            onTimeRangeChange={() => {}}
          >
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={totalMarketsData}>
                <defs>
                  <linearGradient id="totalMarketsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
                <XAxis 
                  dataKey="time" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#A78BFA" 
                  strokeWidth={2}
                  fill="url(#totalMarketsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </motion.div>

        {/* Category Share */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Category Share"
          showTimeRange={false}
        >
          <ResponsiveContainer width="100%" height={240}>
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
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        </motion.div>

        {/* Top 10 Markets by OI */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Top 10 Markets by OI"
          showTimeRange={false}
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topMarketsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                width={60}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {topMarketsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        </motion.div>

        {/* Top Plus Traders */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Top Plus Traders"
          showTimeRange={false}
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topTradersData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={10}
                width={80}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="trades" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        </motion.div>

        {/* Trade Velocity Heatmap */}
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <ChartCard
          title="Trade Velocity Heatmap"
          value="0.2%"
          change="+0.4%"
          showTimeRange={false}
        >
          <div className="grid grid-cols-4 gap-3 h-[240px] items-center">
            {velocityData.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div 
                  className="w-full h-24 rounded-xl transition-all duration-300 hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: `hsl(var(--accent) / ${item.value})`,
                    boxShadow: `0 0 24px hsl(var(--accent) / ${item.value * 0.6})`
                  }}
                />
                <p className="text-xs text-center text-muted-foreground font-medium">{item.period}</p>
              </div>
            ))}
          </div>
        </ChartCard>
        </motion.div>
      </motion.div>

      {/* System Health & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* System Health Cards */}
        <StatCard
          title="Worker Heartbeat"
          value="OK"
          change="75ms"
          changeType="positive"
        />
        <StatCard
          title="API Error Rate"
          value="0.2%"
          change="+Items ago"
          changeType="neutral"
        />
        <StatCard
          title="System Health"
          value="Production"
          change="And running?"
          changeType="positive"
        />
      </div>

      {/* Live Activity Feed */}
      <LiveActivityFeed />
    </div>
  );
}
