import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Resolutions & Disputes</h1>
        <p className="text-muted-foreground">Resolve markets and handle disputes</p>
      </div>

      {/* Pending Resolutions */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Markets Awaiting Resolution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {pendingResolutions.map((market) => (
            <div key={market.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
              <div className="space-y-1">
                <h3 className="font-medium">{market.market}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Badge variant="outline">{market.category}</Badge>
                  <span>Ended: {market.ended}</span>
                  <span>{market.participants} participants</span>
                  <span className="font-medium">OI: {market.oi}</span>
                </div>
              </div>
              <Button className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Resolve
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Disputes */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            Active Disputes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {disputes.map((dispute) => (
            <div key={dispute.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{dispute.market}</h3>
                  <Badge variant={dispute.status === 'Open' ? 'destructive' : 'secondary'}>
                    {dispute.status}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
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
