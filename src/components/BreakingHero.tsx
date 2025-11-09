import { Badge } from "@/components/ui/badge";
import { TrendingUp } from "lucide-react";

const BreakingHero = () => {
  return (
    <div className="bg-primary text-primary-foreground py-2">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl">
          <Badge className="mb-1 bg-primary-foreground text-primary text-xs">
            <TrendingUp className="h-3 w-3 mr-1" />
            Breaking
          </Badge>
          <h1 className="text-sm md:text-base font-semibold leading-tight mb-1 line-clamp-1">
            Will Donald Trump win the 2024 US Presidential Election?
          </h1>
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-primary-foreground/70">Volume</span>
              <span className="font-semibold">$125M</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-primary-foreground/70">24h Volume</span>
              <span className="font-semibold">$2.3M</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreakingHero;
