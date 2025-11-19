import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ChartCardProps {
  title: string;
  value?: string | number;
  change?: string;
  children: ReactNode;
  timeRange?: string;
  onTimeRangeChange?: (value: string) => void;
  showTimeRange?: boolean;
  className?: string;
}

export function ChartCard({ 
  title, 
  value, 
  change, 
  children, 
  timeRange = '24h',
  onTimeRangeChange,
  showTimeRange = true,
  className
}: ChartCardProps) {
  return (
    <Card className={cn("h-full group relative overflow-hidden hover:shadow-2xl transition-all duration-500 border-border/30 bg-gradient-to-br from-card/90 via-card/70 to-card/50 backdrop-blur-xl hover:border-accent/50 hover:shadow-glow-subtle", className)}>
      {/* Colorful ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-neon-purple/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Animated top border */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <CardHeader className="pb-5 relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-sm font-bold text-foreground/90 uppercase tracking-wide flex items-center gap-2">
              <span className="bg-gradient-to-r from-primary via-accent to-neon-purple bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
                {title}
              </span>
            </CardTitle>
            {value && (
              <div className="flex items-baseline gap-3 mt-3">
                <span className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent">{value}</span>
                {change && (
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ring-1 ${
                    change.startsWith('+') 
                      ? 'text-neon-green bg-neon-green/10 ring-neon-green/30 shadow-glow-green' 
                      : 'text-neon-pink bg-neon-pink/10 ring-neon-pink/30 shadow-glow-pink'
                  }`}>
                    {change}
                  </span>
                )}
              </div>
            )}
          </div>
          {showTimeRange && onTimeRangeChange && (
            <ToggleGroup 
              type="single" 
              value={timeRange}
              onValueChange={(value) => value && onTimeRangeChange(value)}
              className="gap-1 bg-muted/20 backdrop-blur-sm rounded-xl p-1 ring-1 ring-border/30"
            >
              <ToggleGroupItem 
                value="1h" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-gradient-to-r data-[state=on]:from-primary data-[state=on]:to-accent data-[state=on]:text-primary-foreground data-[state=on]:shadow-glow-blue rounded-lg transition-all duration-200"
              >
                1H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="24h" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-gradient-to-r data-[state=on]:from-primary data-[state=on]:to-accent data-[state=on]:text-primary-foreground data-[state=on]:shadow-glow-blue rounded-lg transition-all duration-200"
              >
                24H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="7d" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-gradient-to-r data-[state=on]:from-primary data-[state=on]:to-accent data-[state=on]:text-primary-foreground data-[state=on]:shadow-glow-blue rounded-lg transition-all duration-200"
              >
                7D
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-6 relative z-10">
        {children}
      </CardContent>
    </Card>
  );
}
