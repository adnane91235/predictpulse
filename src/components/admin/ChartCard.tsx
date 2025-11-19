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
    <Card className={cn("h-full group relative overflow-hidden hover:shadow-xl transition-all duration-500 border-border/30 bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-sm hover:border-primary/20 hover:shadow-primary/5", className)}>
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-accent/3 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <CardHeader className="pb-5 relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-sm font-bold text-foreground/90 uppercase tracking-wide">{title}</CardTitle>
            {value && (
              <div className="flex items-baseline gap-3 mt-3">
                <span className="text-3xl font-bold bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">{value}</span>
                {change && (
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                    change.startsWith('+') 
                      ? 'text-success bg-success/10 ring-1 ring-success/20' 
                      : 'text-destructive bg-destructive/10 ring-1 ring-destructive/20'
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
              className="gap-1 bg-muted/20 backdrop-blur-sm rounded-lg p-1 ring-1 ring-border/30"
            >
              <ToggleGroupItem 
                value="1h" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-primary/10 data-[state=on]:text-primary data-[state=on]:shadow-sm rounded-md transition-all duration-200"
              >
                1H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="24h" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-primary/10 data-[state=on]:text-primary data-[state=on]:shadow-sm rounded-md transition-all duration-200"
              >
                24H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="7d" 
                className="h-7 px-3 text-xs font-semibold data-[state=on]:bg-primary/10 data-[state=on]:text-primary data-[state=on]:shadow-sm rounded-md transition-all duration-200"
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
