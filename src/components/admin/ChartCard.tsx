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
    <Card className={cn("h-full group hover:shadow-sm transition-all duration-200 border-border/40 bg-card/50", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-sm font-semibold text-foreground/90">{title}</CardTitle>
            {value && (
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-bold">{value}</span>
                {change && (
                  <span className={`text-xs font-medium ${
                    change.startsWith('+') ? 'text-success' : 'text-destructive'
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
              className="gap-0 bg-muted/30 rounded-md p-0.5"
            >
              <ToggleGroupItem 
                value="1h" 
                className="h-6 px-2 text-[10px] data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-sm"
              >
                1H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="24h" 
                className="h-6 px-2 text-[10px] data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-sm"
              >
                24H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="7d" 
                className="h-6 px-2 text-[10px] data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-sm"
              >
                7D
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-5">
        {children}
      </CardContent>
    </Card>
  );
}
