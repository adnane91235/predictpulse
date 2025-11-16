import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";
import { Eye, Download, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { StatCard } from "./StatCard";
import { toast } from "sonner";

interface Stats {
  totalVolume: number;
  totalUsers: number;
  resolvedMarkets: number;
  activeMarkets: number;
}

export function ModernAdminOverview({ accessToken }: { accessToken: string }) {
  const [stats, setStats] = React.useState<Stats | null>(null);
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
      
      setStats({
        totalVolume: data?.totalVolume || 30200,
        totalUsers: data?.totalUsers || 290,
        resolvedMarkets: data?.resolvedMarkets || 145,
        activeMarkets: data?.activeMarkets || 500
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  // Sample data for charts
  const salesData = [
    { year: '1950', value1: 0.05, value2: -0.1 },
    { year: '1955', value1: 0.1, value2: 0.15 },
    { year: '1960', value1: 0.15, value2: 0.2 },
    { year: '1965', value1: 0.08, value2: 0.1 },
    { year: '1970', value1: -0.05, value2: -0.15 },
    { year: '1975', value1: -0.1, value2: -0.2 },
    { year: '1976', value1: 0.2, value2: 0.15 },
    { year: '1977', value1: 0.1, value2: 0.05 },
    { year: '1978', value1: 0.15, value2: 0.2 },
    { year: '1979', value1: 0.18, value2: 0.22 },
    { year: '1980', value1: 0.12, value2: 0.1 },
    { year: '1981', value1: 0.2, value2: 0.18 },
  ];

  const applications = [
    { name: "Able Pro", desc: "Powerful Admin Theme", sales: "16,300", trend: [0.2, 0.5, 0.3, 0.7, 0.4, 0.8], price: "$53", total: "$15,652", color: "emerald" },
    { name: "Photoshop", desc: "Design Software", sales: "26,421", trend: [0.6, 0.3, 0.5, 0.2, 0.4, 0.3], price: "$35", total: "$18,785", color: "blue" },
    { name: "Guruable", desc: "Best Admin Template", sales: "8,265", trend: [0.4, 0.7, 0.5, 0.3, 0.6, 0.4], price: "$98", total: "$9,652", color: "red" },
    { name: "Flatable", desc: "Admin App", sales: "10,652", trend: [0.5, 0.4, 0.6, 0.5, 0.7, 0.6], price: "$20", total: "$7,856", color: "purple" },
  ];

  const userActivity = [
    { name: "John Doe", action: "Lorem ipsum is simply dummy text.", time: "2 min ago", avatar: "JD" },
    { name: "John Doe", action: "Lorem ipsum is simply dummy text.", time: "2 min ago", avatar: "JD" },
    { name: "John Doe", action: "Lorem ipsum is simply dummy text.", time: "2 min ago", avatar: "JD" },
    { name: "John Doe", action: "Lorem ipsum is simply dummy text.", time: "2 min ago", avatar: "JD" },
  ];

  const latestUpdates = [
    { text: "5 New Products were added!", time: "4 hrs ago", type: "success" },
    { text: "Database backup completed!", time: "1 day ago", type: "warning" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-background">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="All Earnings"
          value={`$${stats?.totalVolume?.toLocaleString() || '30,200'}`}
          color="orange"
          sparklineData={[0.3, 0.6, 0.4, 0.8, 0.5, 0.9]}
        />
        <StatCard
          title="Page Views"
          value={`${stats?.totalUsers || 290}+`}
          color="emerald"
          sparklineData={[0.5, 0.3, 0.7, 0.4, 0.8, 0.6]}
        />
        <StatCard
          title="Task Completed"
          value={stats?.resolvedMarkets || 145}
          color="pink"
          sparklineData={[0.4, 0.7, 0.5, 0.9, 0.6, 0.8]}
        />
        <StatCard
          title="Downloads"
          value={stats?.activeMarkets || 500}
          color="cyan"
          sparklineData={[0.6, 0.4, 0.8, 0.5, 0.7, 0.9]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Analytics Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Sales Analytics</CardTitle>
            <span className="text-xs text-muted-foreground">For more details about usage, please refer to amCharts licenses</span>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="year" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={11}
                  tickMargin={10}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={11}
                  tickFormatter={(value) => value.toFixed(1)}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value1" 
                  stroke="#FF6B9D" 
                  strokeWidth={2}
                  dot={{ fill: '#FF6B9D', r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value2" 
                  stroke="#00D2D3" 
                  strokeWidth={2}
                  dot={{ fill: '#00D2D3', r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Project Risk Gauge */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Project Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8">
              <div className="relative w-32 h-32">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="hsl(var(--muted))"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#FF9A76"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56 * 0.6} ${2 * Math.PI * 56}`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-foreground">60%</span>
                </div>
              </div>
              <p className="mt-4 text-lg font-semibold text-foreground">Balanced</p>
              <button className="mt-2 text-sm text-[#FF9A76] hover:underline">Change Your Risk</button>
              <div className="mt-4 w-full flex justify-between text-xs text-muted-foreground">
                <div>
                  <p className="font-medium">AWS 2455</p>
                  <p>Created</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">30th Sep</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-4 py-2 bg-[#FF9A76] text-white rounded-lg hover:bg-[#FF7F66] transition-colors">
              Download Overall Report
            </button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application Sales Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Application Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-5 gap-4 text-xs font-medium text-muted-foreground pb-2 border-b">
                <div>Application</div>
                <div>Sales</div>
                <div>Change</div>
                <div>Avg Price</div>
                <div>Total</div>
              </div>
              {applications.map((app, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-4 items-center text-sm">
                  <div>
                    <input type="checkbox" className="mr-2 accent-primary" />
                    <span className="font-medium">{app.name}</span>
                    <p className="text-xs text-muted-foreground">{app.desc}</p>
                  </div>
                  <div className="font-medium">{app.sales}</div>
                  <div className="w-16 h-8">
                    <svg width="100%" height="100%" viewBox="0 0 60 30" preserveAspectRatio="none">
                      <polyline
                        fill="none"
                        stroke={app.color === 'emerald' ? '#1DD1A1' : app.color === 'blue' ? '#00D2D3' : app.color === 'red' ? '#FF6B9D' : '#9B59B6'}
                        strokeWidth="2"
                        points={app.trend.map((val, i) => 
                          `${(i / (app.trend.length - 1)) * 60},${30 - (val * 25)}`
                        ).join(' ')}
                      />
                    </svg>
                  </div>
                  <div className="font-medium">{app.price}</div>
                  <div className="font-semibold text-[#1DD1A1]">{app.total}</div>
                </div>
              ))}
              <button className="w-full text-center text-sm text-primary hover:underline py-2">
                View all Projects
              </button>
            </div>
          </CardContent>
        </Card>

        {/* User Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userActivity.map((user, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.action}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{user.time}</span>
                    </div>
                  </div>
                </div>
              ))}
              <button className="w-full text-center text-sm text-primary hover:underline py-2">
                View all Projects
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Updates */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Latest Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {latestUpdates.map((update, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    update.type === 'success' ? 'bg-[#FF6B9D]' : 'bg-[#FF9A76]'
                  }`}>
                    <AlertCircle className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{update.text}</p>
                    <p className="text-xs text-muted-foreground">{update.time}</p>
                    <p className="text-xs text-muted-foreground mt-1">Congratulations!</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Information Card */}
        <Card className="bg-gradient-to-br from-[#00D2D3] to-[#00B8D9] text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-lg" />
              <div>
                <h3 className="font-semibold text-lg">Information</h3>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-white/80">Email</p>
                <p className="font-medium">jony@gmail.com</p>
              </div>
              <div>
                <p className="text-white/80">Phone</p>
                <p className="font-medium">0923-333-526136</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
