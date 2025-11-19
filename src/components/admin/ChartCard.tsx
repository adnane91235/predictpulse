import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  value?: string | number;
  change?: string;
  children: ReactNode;
  timeRange?: string;
  onTimeRangeChange?: (value: string) => void;
  showTimeRange?: boolean;
}

export function ChartCard({ 
  title, 
  value, 
  change, 
  children, 
  timeRange = '24h',
  onTimeRangeChange,
  showTimeRange = true 
}: ChartCardProps) {
  return (
    <Card className="h-full group hover:shadow-xl transition-all duration-300 hover:border-primary/20 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base font-bold text-foreground/90 tracking-tight">{title}</CardTitle>
            {value && (
              <div className="flex items-baseline gap-2 mt-3">
                <span className="text-3xl font-bold bg-gradient-to-br from-foreground to-foreground/80 bg-clip-text text-transparent">{value}</span>
                {change && (
                  <span className={`text-sm font-semibold ${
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
              className="gap-0 bg-muted/50 rounded-lg p-0.5"
            >
              <ToggleGroupItem 
                value="1h" 
                className="h-7 px-2.5 text-xs data-[state=on]:bg-background data-[state=on]:shadow-sm"
              >
                1H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="24h" 
                className="h-7 px-2.5 text-xs data-[state=on]:bg-background data-[state=on]:shadow-sm"
              >
                24H
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="7d" 
                className="h-7 px-2.5 text-xs data-[state=on]:bg-background data-[state=on]:shadow-sm"
              >
                7D
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-6">
        {children}
      </CardContent>
    </Card>
  );
}
