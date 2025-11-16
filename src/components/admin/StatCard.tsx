import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  color: "orange" | "emerald" | "pink" | "cyan";
  sparklineData?: number[];
  updateTime?: string;
}

export function StatCard({ title, value, color, sparklineData = [], updateTime = "2:15 am" }: StatCardProps) {
  const colorClasses = {
    orange: "bg-gradient-to-br from-orange-400 to-orange-500",
    emerald: "bg-gradient-to-br from-emerald-400 to-emerald-500",
    pink: "bg-gradient-to-br from-pink-400 to-pink-500",
    cyan: "bg-gradient-to-br from-cyan-400 to-cyan-500",
  };

  const renderSparkline = () => {
    if (sparklineData.length === 0) return null;
    
    const max = Math.max(...sparklineData);
    const min = Math.min(...sparklineData);
    const range = max - min || 1;
    
    const points = sparklineData.map((val, i) => {
      const x = (i / (sparklineData.length - 1)) * 100;
      const y = 100 - ((val - min) / range) * 100;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg className="w-24 h-12 absolute right-4 bottom-4 opacity-30" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {sparklineData.map((val, i) => {
          const x = (i / (sparklineData.length - 1)) * 100;
          const y = 100 - ((val - min) / range) * 100;
          return (
            <rect
              key={i}
              x={x - 1.5}
              y={y - 2}
              width="3"
              height="4"
              fill="white"
              rx="1"
            />
          );
        })}
      </svg>
    );
  };

  return (
    <Card className={`relative overflow-hidden border-0 ${colorClasses[color]} text-white p-6`}>
      <div className="space-y-1">
        <h3 className="text-3xl font-bold">{value}</h3>
        <p className="text-sm text-white/90 font-medium">{title}</p>
      </div>
      
      <div className="flex items-center gap-1 mt-4 text-xs text-white/80">
        <Clock className="h-3 w-3" />
        <span>update : {updateTime}</span>
      </div>

      {renderSparkline()}
    </Card>
  );
}
