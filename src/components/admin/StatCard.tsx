import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  gradient: string;
  chartData?: number[];
}

export function StatCard({ title, value, icon: Icon, change, gradient, chartData }: StatCardProps) {
  return (
    <Card className={`relative overflow-hidden border-0 ${gradient}`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/80 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-white">{value}</h3>
          </div>
          <div className="bg-white/20 p-3 rounded-lg backdrop-blur-sm">
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
        
        {change && (
          <div className="flex items-center gap-2 text-white/90 text-sm">
            <span className="text-xs">📈</span>
            <span>{change}</span>
          </div>
        )}
        
        {chartData && chartData.length > 1 && (
          <div className="absolute bottom-0 right-0 w-40 h-20 opacity-40">
            <svg width="100%" height="100%" viewBox="0 0 100 50" preserveAspectRatio="none" className="overflow-visible">
              <defs>
                <linearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="white" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </linearGradient>
                <filter id={`glow-${title}`}>
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Area fill */}
              <path
                d={(() => {
                  const points = chartData.map((val, idx) => ({
                    x: (idx / (chartData.length - 1)) * 100,
                    y: 50 - (val * 40)
                  }));
                  
                  let path = `M 0,50`;
                  points.forEach((point, i) => {
                    if (i === 0) {
                      path += ` L ${point.x},${point.y}`;
                    } else {
                      const prev = points[i - 1];
                      const cpX = (prev.x + point.x) / 2;
                      path += ` Q ${cpX},${prev.y} ${cpX},${(prev.y + point.y) / 2} Q ${cpX},${point.y} ${point.x},${point.y}`;
                    }
                  });
                  path += ` L 100,50 Z`;
                  return path;
                })()}
                fill={`url(#gradient-${title})`}
                className="transition-all duration-500"
              />
              
              {/* Line stroke */}
              <path
                d={(() => {
                  const points = chartData.map((val, idx) => ({
                    x: (idx / (chartData.length - 1)) * 100,
                    y: 50 - (val * 40)
                  }));
                  
                  let path = `M ${points[0].x},${points[0].y}`;
                  points.forEach((point, i) => {
                    if (i > 0) {
                      const prev = points[i - 1];
                      const cpX = (prev.x + point.x) / 2;
                      path += ` Q ${cpX},${prev.y} ${cpX},${(prev.y + point.y) / 2} Q ${cpX},${point.y} ${point.x},${point.y}`;
                    }
                  });
                  return path;
                })()}
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#glow-${title})`}
                className="transition-all duration-500"
              />
            </svg>
          </div>
        )}
      </div>
    </Card>
  );
}
