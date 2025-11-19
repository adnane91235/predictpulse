import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: LucideIcon;
  className?: string;
}

export function StatCard({ title, value, change, changeType = 'neutral', icon: Icon, className }: StatCardProps) {
  return (
    <Card className={cn(
      "group hover:shadow-xl transition-all duration-300 hover:shadow-primary/10 hover:border-primary/20 bg-card/60 backdrop-blur-sm", 
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground/80 font-medium mb-3">{title}</p>
            <p className="text-4xl font-bold tracking-tight mb-2 bg-gradient-to-br from-foreground to-foreground/80 bg-clip-text text-transparent">{value}</p>
            {change && (
              <p className={cn(
                "text-sm font-semibold flex items-center gap-1",
                changeType === 'positive' && "text-success",
                changeType === 'negative' && "text-destructive",
                changeType === 'neutral' && "text-muted-foreground"
              )}>
                {change}
              </p>
            )}
          </div>
          {Icon && (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:scale-110 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300 shadow-lg shadow-primary/10">
              <Icon className="w-7 h-7 text-primary" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
