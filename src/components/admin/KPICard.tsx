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
  return (
    <Card className="relative overflow-hidden border-border/30 bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl hover:shadow-xl hover:border-primary/30 transition-all duration-500 group">
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-widest">{title}</p>
            <p className="text-4xl font-bold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">{value}</p>
            {change && (
              <p
                className={cn(
                  'text-sm font-bold px-2.5 py-1 rounded-lg inline-block',
                  changeType === 'positive' && 'text-success bg-success/10 ring-1 ring-success/20',
                  changeType === 'negative' && 'text-destructive bg-destructive/10 ring-1 ring-destructive/20',
                  changeType === 'neutral' && 'text-muted-foreground bg-muted/20'
                )}
              >
                {change}
              </p>
            )}
          </div>
          <div className={cn('relative p-3 rounded-2xl transition-all duration-300 group-hover:shadow-lg', iconColor || 'bg-primary/10 ring-1 ring-primary/20 group-hover:ring-primary/40')}>
            <Icon className={cn('w-6 h-6', iconColor ? 'text-current' : 'text-primary')} />
            <div className="absolute inset-0 rounded-2xl bg-primary/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
