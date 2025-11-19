import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  iconColor?: string;
}

export function KPICard({ title, value, change, changeType = 'neutral', icon: Icon, iconColor }: KPICardProps) {
  // Determine glow color based on change type
  const glowClass = changeType === 'positive' ? 'shadow-glow-green' : changeType === 'negative' ? 'shadow-glow-pink' : '';
  
  return (
    <Card className="relative overflow-hidden border-border/30 bg-gradient-to-br from-card/90 via-card/70 to-card/50 backdrop-blur-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-500 group">
      {/* Vibrant background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-neon-purple/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Animated corner accent */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/20 to-transparent rounded-bl-full opacity-50" />
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-widest">{title}</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
              {value}
            </p>
            {change && (
              <p
                className={cn(
                  'text-sm font-bold px-3 py-1.5 rounded-xl inline-block ring-1 transition-all duration-300',
                  changeType === 'positive' && 'text-neon-green bg-neon-green/10 ring-neon-green/30 hover:shadow-glow-green',
                  changeType === 'negative' && 'text-neon-pink bg-neon-pink/10 ring-neon-pink/30 hover:shadow-glow-pink',
                  changeType === 'neutral' && 'text-muted-foreground bg-muted/20 ring-muted'
                )}
              >
                {change}
              </p>
            )}
          </div>
          <div className={cn(
            'relative p-3 rounded-2xl transition-all duration-300 group-hover:shadow-xl ring-1',
            iconColor || 'bg-gradient-to-br from-primary/15 to-accent/10 ring-primary/30 group-hover:ring-primary/60'
          )}>
            <Icon className={cn('w-6 h-6 transition-transform duration-300 group-hover:scale-110', iconColor ? 'text-current' : 'text-primary group-hover:text-accent')} />
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-glow-pulse" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
