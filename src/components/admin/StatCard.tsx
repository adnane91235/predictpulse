import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  sparklineData?: number[];
}

export function StatCard({ title, value, icon: Icon, color, sparklineData }: StatCardProps) {
  const colors = {
    coral: "bg-gradient-to-br from-[#FF9A76] to-[#FF7F66]",
    emerald: "bg-gradient-to-br from-[#1DD1A1] to-[#10AC84]",
    pink: "bg-gradient-to-br from-[#FF6B9D] to-[#F54C7A]",
    cyan: "bg-gradient-to-br from-[#00D2D3] to-[#00B8D9]",
  };

  return (
    <Card className={`relative overflow-hidden border-0 ${colors[color as keyof typeof colors]} p-6`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-white mb-1">{value}</h3>
          <p className="text-white/90 text-sm font-medium">{title}</p>
        </div>
        {sparklineData && (
          <div className="w-20 h-12">
            <svg width="100%" height="100%" viewBox="0 0 80 48" preserveAspectRatio="none">
              <polyline
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeOpacity="0.8"
                points={sparklineData.map((val, idx) => 
                  `${(idx / (sparklineData.length - 1)) * 80},${48 - (val * 40)}`
                ).join(' ')}
              />
            </svg>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2 text-white/80 text-xs">
        <Icon className="h-3 w-3" />
        <span>update: 2:15 am</span>
      </div>
    </Card>
  );
}
