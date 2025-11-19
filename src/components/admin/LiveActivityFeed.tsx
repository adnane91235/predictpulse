import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRealtimeTrades } from '@/hooks/useRealtimeTrades';
import { Activity, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function LiveActivityFeed() {
  const { trades, loading } = useRealtimeTrades(8);

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-border/30 hover:border-primary/30 transition-all duration-500">
      {/* Ambient glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-50" />
      
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-base font-bold flex items-center gap-3">
          <div className="relative">
            <Activity className="w-5 h-5 text-primary animate-pulse" />
            <div className="absolute inset-0 w-5 h-5 bg-primary/20 blur-lg rounded-full animate-pulse" />
          </div>
          <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Live Activity Feed</span>
          <Badge variant="default" className="text-xs h-6 ml-auto px-3 font-semibold shadow-lg shadow-primary/30">
            LIVE
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 relative z-10">
        {loading ? (
          <div className="text-sm text-muted-foreground text-center py-8 font-medium">
            Loading activity...
          </div>
        ) : trades.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8 font-medium">
            No recent activity
          </div>
        ) : (
          trades.map((trade) => (
            <div
              key={trade.id}
              className="flex items-center justify-between p-3 rounded-xl bg-background/40 backdrop-blur-sm border border-border/30 hover:border-primary/30 animate-fade-in transition-all duration-300 hover:shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center ring-1 ring-primary/20">
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {trade.side === 'buy' ? 'Buy' : 'Sell'} {Math.abs(trade.shares).toFixed(0)} shares
                  </p>
                  <p className="text-xs text-muted-foreground font-medium">
                    @ ${trade.price.toFixed(2)} • ${Math.abs(trade.cost_usd).toFixed(2)}
                  </p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                {formatDistanceToNow(new Date(trade.created_at), { addSuffix: true })}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
