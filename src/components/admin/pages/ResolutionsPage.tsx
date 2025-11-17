import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

const pendingResolutions = [
  { id: '1', market: 'Bitcoin above $100K by EOY', category: 'Crypto', ended: '2023-12-31', participants: 145, oi: '$320K' },
  { id: '2', market: 'Fed Rate Decision March', category: 'Economy', ended: '2024-03-20', participants: 89, oi: '$210K' },
];

const disputes = [
  { id: '1', market: 'Super Bowl Winner', status: 'Open', reason: 'Incorrect outcome', user: '@trader123', created: '2024-01-15' },
  { id: '2', market: 'ETH Merge', status: 'Triaged', reason: 'Timing dispute', user: '@crypto_bull', created: '2024-01-10' },
];

export function ResolutionsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold mb-1">Resolutions & Disputes</h1>
        <p className="text-sm text-muted-foreground">Resolve markets and handle disputes</p>
      </div>

      {/* Pending Resolutions */}
      <Card className="bg-card/30 backdrop-blur-md border-white/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Markets Awaiting Resolution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {pendingResolutions.map((market) => (
            <div key={market.id} className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-white/5">
              <div className="space-y-1">
                <h3 className="font-medium text-sm">{market.market}</h3>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs h-5">{market.category}</Badge>
                  <span>Ended: {market.ended}</span>
                  <span>{market.participants} participants</span>
                  <span className="font-medium">OI: {market.oi}</span>
                </div>
              </div>
              <Button size="sm" className="gap-2">
                <CheckCircle className="w-3 h-3" />
                Resolve
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Disputes */}
      <Card className="bg-card/30 backdrop-blur-md border-white/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Active Disputes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {disputes.map((dispute) => (
            <div key={dispute.id} className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-white/5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">{dispute.market}</h3>
                  <Badge variant={dispute.status === 'Open' ? 'destructive' : 'secondary'} className="text-xs h-5">
                    {dispute.status}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  <p>Reason: {dispute.reason}</p>
                  <p>Filed by: {dispute.user} on {dispute.created}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">Review</Button>
                <Button variant="outline" size="sm">Dismiss</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
