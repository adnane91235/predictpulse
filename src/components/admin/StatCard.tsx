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
        
        {chartData && (
          <div className="absolute bottom-0 right-0 w-32 h-16 opacity-30">
            <svg width="100%" height="100%" viewBox="0 0 100 50" preserveAspectRatio="none">
              <polyline
                fill="none"
                stroke="white"
                strokeWidth="2"
                points={chartData.map((val, idx) => 
                  `${(idx / (chartData.length - 1)) * 100},${50 - (val * 40)}`
                ).join(' ')}
              />
            </svg>
          </div>
        )}
      </div>
    </Card>
  );
}
