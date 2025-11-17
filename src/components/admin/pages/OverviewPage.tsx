import { Card } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowUp, ArrowDown } from 'lucide-react';

const volumeData = [
  { time: '00:00', volume1: 4.2, volume2: 6.5 },
  { time: '04:00', volume1: 3.8, volume2: 5.9 },
  { time: '08:00', volume1: 5.1, volume2: 7.2 },
  { time: '12:00', volume1: 6.8, volume2: 8.9 },
  { time: '16:00', volume1: 5.5, volume2: 7.5 },
  { time: '20:00', volume1: 4.9, volume2: 6.8 },
];

const activeUsersData = [
  { time: '1 hour', users: 320 },
  { time: '2 hours', users: 380 },
  { time: '3 hours', users: 420 },
  { time: '4 hours', users: 390 },
  { time: '5 hours', users: 450 },
  { time: '6 hours', users: 480 },
  { time: '7 Day', users: 470 },
];

const categoryData = [
  { name: 'Q4 2n₽1', value: 35, color: '#A855F7' },
  { name: 'Pic0rus', value: 25, color: '#3DD9D8' },
  { name: '$2.5☾', value: 20, color: '#EC4899' },
  { name: 'Sports', value: 15, color: '#F59E0B' },
  { name: 'Other', value: 5, color: '#10B981' },
];

const topMarkets = [
  { name: 'Ri0n', value: 702875, color: '#A855F7' },
  { name: 'Tyubb', value: 237915, color: '#EC4899' },
  { name: 'Salato', value: 700456, color: '#EF4444' },
  { name: 'Trxop', value: 673885, color: '#F97316' },
  { name: 'Groug', value: 45098, color: '#F59E0B' },
  { name: 'Blhbp', value: 906095, color: '#84CC16' },
  { name: 'Skoij', value: 518734, color: '#22C55E' },
  { name: 'Yourra', value: 320000, color: '#10B981' },
];

const topTraders = [
  { name: 'Acrilm 2h', value: 85 },
  { name: 'AtoR. 2t,', value: 78 },
  { name: 'Nalent d9z', value: 72 },
  { name: 'Solasp .1N', value: 65 },
  { name: 'SotPTR .9', value: 58 },
  { name: 'hoj..31 97', value: 52 },
  { name: 's.9oggy £.%', value: 45 },
];

const queueData = [
  { time: '2m', value: 45 },
  { time: '', value: 52 },
  { time: '', value: 48 },
  { time: '', value: 65 },
  { time: '', value: 58 },
  { time: '', value: 72 },
  { time: '', value: 67 },
];

const workerData = [
  { time: '', value: 0.5 },
  { time: '', value: 0.3 },
  { time: '', value: 0.4 },
  { time: '', value: 0.6 },
  { time: '', value: 0.8 },
  { time: '', value: 0.7 },
  { time: '75m', value: 0.9 },
];

export function OverviewPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Overview</h1>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-xs rounded-md bg-secondary hover:bg-secondary/80 transition-colors">1an | 5ap</button>
          <button className="px-3 py-1.5 text-xs rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">D8</button>
          <button className="px-3 py-1.5 text-xs rounded-md bg-secondary hover:bg-secondary/80 transition-colors">0e1</button>
          <button className="px-3 py-1.5 text-xs rounded-md bg-secondary hover:bg-secondary/80 transition-colors">× 8a</button>
        </div>
      </div>

      {/* Top Grid - Main Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Volume Over Time */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Volume Over Time</h3>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold">$9.23M</span>
              <span className="text-lg font-semibold text-muted-foreground">78.15M</span>
              <span className="flex items-center text-sm text-success">
                <ArrowUp className="w-3 h-3 mr-0.5" />
                9%
              </span>
            </div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="volume1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="volume2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3DD9D8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3DD9D8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="volume1" stroke="#A855F7" fill="url(#volume1)" strokeWidth={2} />
                <Area type="monotone" dataKey="volume2" stroke="#3DD9D8" fill="url(#volume2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>+1 Hour</span>
              <span>3d/10Bm</span>
              <span>7 Days</span>
            </div>
          </div>
        </Card>

        {/* Active Users Over Time */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Active Users Over Time</h3>
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={activeUsersData}>
                <defs>
                  <linearGradient id="users" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3DD9D8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3DD9D8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="users" stroke="#3DD9D8" fill="url(#users)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>1 hour</span>
              <span>3 A Hours</span>
              <span>7 Day</span>
            </div>
          </div>
        </Card>

        {/* Category Share */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Category Share</h3>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center">
                <div className="text-2xl font-bold">470k</div>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#A855F7]"></div>
                  <span className="text-muted-foreground">Q4 2n₽1</span>
                </div>
                <span className="text-success">$2.5☾</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#3DD9D8]"></div>
                  <span className="text-muted-foreground">Sports</span>
                </div>
                <span className="text-muted-foreground">msoab</span>
                <span className="text-destructive">+0.8%</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Top 10 Markets */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Top 10 Markets OI</h3>
            <div className="space-y-2">
              {topMarkets.slice(0, 5).map((market, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-16">{market.name}</span>
                  <div className="flex-1 h-5 bg-secondary rounded-sm overflow-hidden">
                    <div 
                      className="h-full rounded-sm" 
                      style={{ 
                        width: `${(market.value / 1000000) * 100}%`,
                        background: market.color
                      }}
                    />
                  </div>
                  <span className="text-xs font-medium w-16 text-right">${(market.value / 1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2">
              <span>0 3K</span>
              <span>5.8K</span>
              <span>3.3K</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Top 10 Markets by OI - Extended */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Top 10 Markets by OI</h3>
            <div className="space-y-1.5">
              {topMarkets.map((market, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground w-12">{market.name}</span>
                  <div className="flex-1 h-4 bg-secondary rounded-sm overflow-hidden">
                    <div 
                      className="h-full rounded-sm" 
                      style={{ 
                        width: `${(market.value / 1000000) * 100}%`,
                        background: market.color
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-medium w-14 text-right">${(market.value / 1000).toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Top Phu Traders */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Top Phu Traders</h3>
            <div className="space-y-1.5">
              {topTraders.map((trader, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground w-20">{trader.name}</span>
                  <div className="flex-1 h-4 bg-secondary rounded-sm overflow-hidden">
                    <div 
                      className="h-full rounded-sm bg-[#3DD9D8]" 
                      style={{ width: `${trader.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-2">
              <span>0 9k</span>
              <span>16k</span>
              <span>3.8k</span>
              <span>6h</span>
            </div>
          </div>
        </Card>

        {/* Trade Velocity Heatmap */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Trade Velocity Heatmap</h3>
            <div className="flex items-center justify-center gap-2 py-6">
              <div className="w-16 h-16 rounded-lg bg-success/20 border border-success/30"></div>
              <div className="w-16 h-16 rounded-lg bg-success/30 border border-success/40"></div>
              <div className="w-16 h-16 rounded-lg bg-success/20 border border-success/30"></div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-3xl font-bold">0.2%</div>
              <div className="text-sm text-success">0.4%</div>
              <div className="text-xs text-muted-foreground">21:hhr,\\on</div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>1 hour</span>
              <span>Day</span>
              <span>Wed</span>
              <span>WKl8</span>
              <span>Yuar</span>
            </div>
          </div>
        </Card>

        {/* Duplicate for layout */}
        <Card className="col-span-1 lg:col-span-1 p-4 bg-card border-border/50">
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Trade Velocity Heatmap</h3>
            <div className="flex items-center justify-center gap-2 py-6">
              <div className="w-16 h-16 rounded-lg bg-primary/20 border border-primary/30"></div>
              <div className="w-16 h-16 rounded-lg bg-primary/30 border border-primary/40"></div>
              <div className="w-16 h-16 rounded-lg bg-primary/20 border border-primary/30"></div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-3xl font-bold">0.2%</div>
              <div className="text-sm text-muted-foreground">6h</div>
              <div className="text-xs text-muted-foreground">SJ</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Row - System Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Queue Depth */}
        <Card className="p-4 bg-card border-border/50">
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground">Queus Depth</h3>
            <div className="text-sm text-muted-foreground">67 pesing</div>
            <ResponsiveContainer width="100%" height={60}>
              <AreaChart data={queueData}>
                <defs>
                  <linearGradient id="queue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#A855F7" fill="url(#queue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="text-[10px] text-muted-foreground">2.8</div>
          </div>
        </Card>

        {/* Worker Heartbeat */}
        <Card className="p-4 bg-card border-border/50">
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground">Worker Heartbeat</h3>
            <div className="text-2xl font-bold text-success">OK</div>
            <ResponsiveContainer width="100%" height={60}>
              <AreaChart data={workerData}>
                <defs>
                  <linearGradient id="worker" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#10B981" fill="url(#worker)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="text-[10px] text-muted-foreground">75m</div>
          </div>
        </Card>

        {/* CK */}
        <Card className="p-4 bg-card border-border/50">
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground">CK</h3>
            <ResponsiveContainer width="100%" height={80}>
              <AreaChart data={workerData}>
                <defs>
                  <linearGradient id="ck" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3DD9D8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3DD9D8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#3DD9D8" fill="url(#ck)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* API Error Rate */}
        <Card className="p-4 bg-card border-border/50">
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground">API Error Rate</h3>
            <div className="text-2xl font-bold">0.2%</div>
            <div className="text-xs text-muted-foreground">÷ item/s ego</div>
          </div>
        </Card>

        {/* System Health */}
        <Card className="p-4 bg-card border-border/50">
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground">System health</h3>
            <div className="text-xs text-muted-foreground">And euringx?</div>
            <div className="text-xs text-muted-foreground">40·10</div>
            <div className="text-xs text-muted-foreground">Pholuiton</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
