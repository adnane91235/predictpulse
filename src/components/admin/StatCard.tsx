import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: LucideIcon;
  className?: string;
  chartData?: Array<{ value: number }>;
}

export function StatCard({ 
  title, 
  value, 
  change, 
  changeType = 'neutral', 
  icon: Icon, 
  className,
  chartData 
}: StatCardProps) {
  // Determine accent color based on card position
  const accentColors = ['neon-cyan', 'neon-purple', 'neon-pink', 'neon-green'];
  const randomAccent = accentColors[Math.floor(Math.random() * accentColors.length)];
  
  return (
    <Card className={cn(
      "group relative overflow-hidden hover:shadow-2xl transition-all duration-500 border-border/30 bg-gradient-to-br from-card/90 via-card/70 to-card/50 backdrop-blur-xl hover:border-primary/50", 
      className
    )}>
      {/* Colorful glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/10 to-neon-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Animated border gradient */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
           style={{
             background: 'linear-gradient(135deg, transparent 0%, hsl(var(--primary)) 50%, transparent 100%)',
             filter: 'blur(20px)',
             transform: 'translateZ(0)'
           }} 
      />
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-start justify-between mb-5">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground/80 font-semibold mb-3 uppercase tracking-widest">{title}</p>
            <p className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
              {value}
            </p>
          </div>
          {Icon && (
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center ring-1 ring-primary/30 group-hover:ring-primary/60 group-hover:shadow-glow-cyan transition-all duration-300">
              <Icon className="w-6 h-6 text-primary group-hover:text-accent transition-colors duration-300" />
              <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-glow-pulse" />
            </div>
          )}
        </div>
        
        {chartData && (
          <div className="h-20 -mx-1 mb-2 mt-3 relative">
            {/* Gradient background under chart */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent rounded-lg" />
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.5}/>
                    <stop offset="50%" stopColor="hsl(var(--accent))" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="hsl(var(--neon-purple))" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="url(#gradient-${title})"
                  strokeWidth={3}
                  fill={`url(#gradient-${title})`}
                  animationDuration={1500}
                  animationEasing="ease-out"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
