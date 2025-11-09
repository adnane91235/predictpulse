import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MarketCardProps {
  title: string;
  category: string;
  volume: string;
  yesPrice: number;
  noPrice: number;
  trend?: "up" | "down";
}

const MarketCard = ({ title, category, volume, yesPrice, noPrice, trend }: MarketCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant="secondary" className="text-xs">
            {category}
          </Badge>
          {trend && (
            <div className={`flex items-center gap-1 text-xs ${trend === "up" ? "text-success" : "text-destructive"}`}>
              {trend === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            </div>
          )}
        </div>
        <h3 className="font-semibold text-base line-clamp-2">{title}</h3>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-muted-foreground">Volume: {volume}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-success/10 border border-success/20 rounded-lg p-3 text-center">
            <div className="text-xs text-muted-foreground mb-1">Yes</div>
            <div className="text-lg font-bold text-success">{yesPrice}¢</div>
          </div>
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-center">
            <div className="text-xs text-muted-foreground mb-1">No</div>
            <div className="text-lg font-bold text-destructive">{noPrice}¢</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MarketCard;
