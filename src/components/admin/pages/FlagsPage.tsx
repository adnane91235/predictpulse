import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2 } from 'lucide-react';

const mockFlags = [
  { id: '1', key: 'enable_new_markets', enabled: true, rollout: 100, description: 'Allow users to create new markets' },
  { id: '2', key: 'beta_analytics', enabled: true, rollout: 25, description: 'New analytics dashboard for beta users' },
  { id: '3', key: 'maintenance_mode', enabled: false, rollout: 0, description: 'Put platform in maintenance mode' },
];

export function FlagsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Feature Flags</h1>
          <p className="text-muted-foreground">Control feature rollout and experiments</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          New Flag
        </Button>
      </div>

      {/* Create Flag Form */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Create Feature Flag</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="flagKey">Flag Key</Label>
              <Input id="flagKey" placeholder="my_feature_flag" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rollout">Rollout Percentage</Label>
              <Input id="rollout" type="number" min="0" max="100" placeholder="0" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="What does this flag control?" rows={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="config">Configuration (JSON)</Label>
            <Textarea 
              id="config" 
              placeholder='{"option": "value"}' 
              rows={4} 
              className="font-mono text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Existing Flags */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Active Flags</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {mockFlags.map((flag) => (
            <div key={flag.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{flag.key}</code>
                  <Badge variant={flag.enabled ? 'default' : 'secondary'}>
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{flag.description}</p>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-muted-foreground">Rollout: {flag.rollout}%</span>
                  <div className="flex-1 max-w-xs h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all" 
                      style={{ width: `${flag.rollout}%` }} 
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={flag.enabled} />
                <Button variant="ghost" size="icon">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
