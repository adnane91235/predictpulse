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
      className="group relative overflow-hidden border-border/30 bg-gradient-to-br from-card via-card/95 to-card/90 backdrop-blur-sm transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/30 hover:scale-[1.02] min-w-[280px]"
    >
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at top right, ${gradient.split(',')[0]}10, transparent 70%)`,
        }}
      />
      <CardContent className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
              {title}
            </p>
            <h3 className="text-4xl font-bold text-foreground tracking-tight">
              {value}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 ring-1 ring-primary/20 shadow-lg shadow-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
        
        {change !== undefined && (
          <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg ${
            change >= 0 
              ? 'bg-gradient-to-r from-green-500/15 to-green-500/10 text-green-500 ring-1 ring-green-500/30 shadow-sm shadow-green-500/10' 
              : 'bg-gradient-to-r from-red-500/15 to-red-500/10 text-red-500 ring-1 ring-red-500/30 shadow-sm shadow-red-500/10'
          }`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
            <span className="text-[10px] opacity-70 ml-0.5">vs last</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
