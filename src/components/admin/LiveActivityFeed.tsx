import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRealtimeTrades } from '@/hooks/useRealtimeTrades';
import { Activity, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function LiveActivityFeed() {
  const { trades, loading } = useRealtimeTrades(8);

  return (
    <Card className="bg-card/30 backdrop-blur-md border-white/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="w-4 h-4 text-chart-1 animate-pulse" />
          Live Activity Feed
          <Badge variant="default" className="text-xs h-5 ml-auto">
            LIVE
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading ? (
          <div className="text-xs text-muted-foreground text-center py-4">
            Loading activity...
          </div>
        ) : trades.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-4">
            No recent activity
          </div>
        ) : (
          trades.map((trade) => (
            <div
              key={trade.id}
              className="flex items-center justify-between p-2 rounded-lg bg-black/20 border border-white/5 animate-fade-in"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3 h-3 text-chart-1" />
                <div>
                  <p className="text-xs font-medium">
                    {trade.side === 'buy' ? 'Buy' : 'Sell'} {Math.abs(trade.shares).toFixed(0)} shares
                  </p>
                  <p className="text-xs text-muted-foreground">
                    @ ${trade.price.toFixed(2)} • ${Math.abs(trade.cost_usd).toFixed(2)}
                  </p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(trade.created_at), { addSuffix: true })}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
