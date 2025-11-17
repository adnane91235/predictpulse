import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Copy, Trash2, Play } from 'lucide-react';

const mockWebhooks = [
  { id: '1', url: 'https://example.com/webhook', events: ['market.created', 'market.resolved'], active: true },
  { id: '2', url: 'https://analytics.example.com/events', events: ['trade.executed'], active: true },
];

const mockApiKeys = [
  { id: '1', name: 'Production API', key: 'pk_live_...1234', created: '2024-01-01', expires: '2025-01-01', scoped: ['read:markets', 'write:trades'] },
  { id: '2', name: 'Analytics', key: 'pk_live_...5678', created: '2024-01-10', expires: 'Never', scoped: ['read:*'] },
];

export function DevelopersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Developers</h1>
        <p className="text-muted-foreground">Webhooks, API keys, and integrations</p>
      </div>

      <Tabs defaultValue="webhooks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="apikeys">API Keys</TabsTrigger>
        </TabsList>

        <TabsContent value="webhooks" className="space-y-4">
          {/* Create Webhook */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Create Webhook</CardTitle>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Webhook
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="webhookUrl">Webhook URL</Label>
                <Input id="webhookUrl" placeholder="https://example.com/webhook" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="webhookEvents">Events</Label>
                <Select>
                  <SelectTrigger id="webhookEvents">
                    <SelectValue placeholder="Select events" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="market.created">market.created</SelectItem>
                    <SelectItem value="market.updated">market.updated</SelectItem>
                    <SelectItem value="market.resolved">market.resolved</SelectItem>
                    <SelectItem value="trade.executed">trade.executed</SelectItem>
                    <SelectItem value="user.created">user.created</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Existing Webhooks */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Active Webhooks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockWebhooks.map((webhook) => (
                <div key={webhook.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-mono">{webhook.url}</code>
                      <Badge variant={webhook.active ? 'default' : 'secondary'}>
                        {webhook.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      {webhook.events.map((event, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {event}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" title="Test Webhook">
                      <Play className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apikeys" className="space-y-4">
          {/* Create API Key */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Create API Key</CardTitle>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Key
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="keyName">Key Name</Label>
                <Input id="keyName" placeholder="Production API" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keyExpiry">Expires</Label>
                <Input id="keyExpiry" type="date" />
              </div>
              <div className="space-y-2">
                <Label>Scopes</Label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    read:markets
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    write:markets
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    read:trades
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="rounded" />
                    write:trades
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Existing API Keys */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Active API Keys</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockApiKeys.map((apiKey) => (
                <div key={apiKey.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/20">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{apiKey.name}</h3>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{apiKey.key}</code>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Created: {apiKey.created} • Expires: {apiKey.expires}
                    </div>
                    <div className="flex gap-1">
                      {apiKey.scoped.map((scope, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" title="Copy Key">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
