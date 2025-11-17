import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Shield, AlertTriangle } from 'lucide-react';

export function RiskPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Risk & Limits</h1>
        <p className="text-muted-foreground">Configure platform risk controls</p>
      </div>

      {/* Global Kill Switch */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm border-destructive/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            Emergency Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/20 bg-destructive/5">
            <div>
              <h3 className="font-medium">Global Trading Pause</h3>
              <p className="text-sm text-muted-foreground">Immediately halt all trading platform-wide</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Position Limits */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Position Limits
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxOrderSize">Max Order Size (USD)</Label>
              <Input id="maxOrderSize" type="number" placeholder="10000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="perUserExposure">Per-User Max Exposure (USD)</Label>
              <Input id="perUserExposure" type="number" placeholder="50000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="perMarketExposure">Per-Market Max Exposure (USD)</Label>
              <Input id="perMarketExposure" type="number" placeholder="100000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dailyTradeCap">Daily Trade Cap per User</Label>
              <Input id="dailyTradeCap" type="number" placeholder="100" />
            </div>
          </div>
          <Button className="w-full sm:w-auto">Save Limits</Button>
        </CardContent>
      </Card>

      {/* Rate Limits */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Rate Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiRateLimit">API Requests per Minute</Label>
              <Input id="apiRateLimit" type="number" placeholder="100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tradeRateLimit">Trades per Minute</Label>
              <Input id="tradeRateLimit" type="number" placeholder="10" />
            </div>
          </div>
          <Button className="w-full sm:w-auto">Save Rate Limits</Button>
        </CardContent>
      </Card>

      {/* Recent Limit Triggers */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Recent Limit Triggers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
              <div>
                <p className="text-sm font-medium">User @whale_watcher hit exposure limit</p>
                <p className="text-xs text-muted-foreground">2024-01-15 14:32</p>
              </div>
              <span className="text-xs text-destructive">Blocked</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
              <div>
                <p className="text-sm font-medium">Market "2024 Election" reached OI cap</p>
                <p className="text-xs text-muted-foreground">2024-01-15 12:15</p>
              </div>
              <span className="text-xs text-destructive">Blocked</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
