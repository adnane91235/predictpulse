import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRealtimeTrades } from '@/hooks/useRealtimeTrades';
import { Activity, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function LiveActivityFeed() {
  const { trades, loading } = useRealtimeTrades(8);

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-card/90 via-card/70 to-card/50 backdrop-blur-xl border-border/30 hover:border-accent/50 transition-all duration-500 hover:shadow-glow-cyan">
      {/* Vibrant ambient glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/10 via-transparent to-neon-purple/10 opacity-50" />
      
      {/* Animated side accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-neon-cyan via-primary to-neon-purple animate-rainbow-shift bg-[length:100%_200%]" />
      
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-base font-bold flex items-center gap-3">
          <div className="relative">
            <Activity className="w-5 h-5 text-neon-cyan animate-pulse" />
            <div className="absolute inset-0 w-5 h-5 bg-neon-cyan/30 blur-lg rounded-full animate-pulse" />
          </div>
          <span className="bg-gradient-to-r from-neon-cyan via-primary to-neon-purple bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
            Live Activity Feed
          </span>
          <Badge variant="default" className="text-xs h-6 ml-auto px-3 font-semibold shadow-glow-cyan bg-gradient-to-r from-neon-cyan to-primary border-neon-cyan/30">
            <span className="animate-pulse">●</span> LIVE
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2.5 relative z-10">
        {loading ? (
          <div className="text-sm text-muted-foreground text-center py-8 font-medium">
            <div className="inline-block w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin mb-2" />
            <p>Loading activity...</p>
          </div>
        ) : trades.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-8 font-medium">
            No recent activity
          </div>
        ) : (
          trades.map((trade, index) => (
            <div
              key={trade.id}
              className="flex items-center justify-between p-3 rounded-xl bg-background/50 backdrop-blur-sm border border-border/30 hover:border-accent/50 animate-fade-in transition-all duration-300 hover:shadow-glow-subtle group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center ring-1 ring-primary/30 group-hover:ring-accent/50 group-hover:shadow-glow-blue transition-all">
                  <TrendingUp className="w-4 h-4 text-primary group-hover:text-accent transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold bg-gradient-to-r from-foreground to-primary/80 bg-clip-text text-transparent">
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
