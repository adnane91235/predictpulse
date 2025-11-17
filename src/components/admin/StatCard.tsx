import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: number;
  gradient: string;
  chartData?: number[];
}

function generatePath(data: number[], width: number, height: number, closePath: boolean): string {
  if (data.length < 2) return "";
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((val, idx) => ({
    x: (idx / (data.length - 1)) * width,
    y: height - ((val - min) / range) * (height * 0.7) - height * 0.15
  }));
  
  let path = closePath ? `M 0,${height}` : `M ${points[0].x},${points[0].y}`;
  
  if (closePath) {
    path += ` L ${points[0].x},${points[0].y}`;
  }
  
  for (let i = 1; i < points.length; i++) {
    const curr = points[i];
    path += ` L ${curr.x},${curr.y}`;
  }
  
  if (closePath) {
    path += ` L ${width},${height} Z`;
  }
  
  return path;
}

export function StatCard({ title, value, icon: Icon, change, gradient, chartData }: StatCardProps) {
  return (
    <Card 
      className="group relative overflow-hidden border-border/20 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:border-primary/20 hover:scale-[1.02] min-w-[280px]"
    >
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at top right, ${gradient.split(',')[0]}20, transparent 70%)`,
        }}
      />
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              {title}
            </p>
            <h3 className="text-3xl font-bold text-foreground tracking-tight">
              {value}
            </h3>
          </div>
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 ring-1 ring-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
        
        {change !== undefined && (
          <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md ${
            change >= 0 
              ? 'bg-green-500/10 text-green-500 ring-1 ring-green-500/20' 
              : 'bg-red-500/10 text-red-500 ring-1 ring-red-500/20'
          }`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </div>
        )}

        {chartData && chartData.length > 0 && (
          <div className="mt-4 w-full h-14 opacity-40 group-hover:opacity-60 transition-opacity">
            <svg width="100%" height="100%" viewBox="0 0 200 56" preserveAspectRatio="none">
              <defs>
                <linearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              {/* Area fill */}
              <path
                d={generatePath(chartData, 200, 56, true)}
                fill={`url(#gradient-${title})`}
                className="text-primary"
              />
              
              {/* Line with glow */}
              <path
                d={generatePath(chartData, 200, 56, false)}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-primary drop-shadow-[0_0_6px_currentColor]"
              />
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
