import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockTrades = [
  { id: '1', time: '2024-01-15 14:32', user: '@trader123', market: '2024 Election', side: 'BUY YES', shares: 100, price: '$0.65', cost: '$65.00' },
  { id: '2', time: '2024-01-15 14:28', user: '@crypto_bull', market: 'BTC Price', side: 'SELL NO', shares: 50, price: '$0.42', cost: '$21.00' },
  { id: '3', time: '2024-01-15 14:15', user: '@whale_watcher', market: 'Super Bowl', side: 'BUY YES', shares: 500, price: '$0.58', cost: '$290.00' },
  { id: '4', time: '2024-01-15 13:45', user: '@day_trader', market: 'Fed Rate', side: 'BUY NO', shares: 75, price: '$0.35', cost: '$26.25' },
];

const volumeData = [
  { time: '10:00', volume: 15000 },
  { time: '11:00', volume: 18000 },
  { time: '12:00', volume: 22000 },
  { time: '13:00', volume: 28000 },
  { time: '14:00', volume: 25000 },
];

export function TradesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Trades</h1>
          <p className="text-muted-foreground">Monitor all platform trades</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Trade Volume Chart */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg">Trade Volume (Today)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={volumeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))' 
                }} 
              />
              <Line type="monotone" dataKey="volume" stroke="hsl(var(--primary))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Search */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by user, market, or trade ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Trades Table */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Market</TableHead>
                <TableHead>Side</TableHead>
                <TableHead>Shares</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTrades.map((trade) => (
                <TableRow key={trade.id}>
                  <TableCell className="font-mono text-sm">{trade.time}</TableCell>
                  <TableCell>{trade.user}</TableCell>
                  <TableCell className="max-w-xs truncate">{trade.market}</TableCell>
                  <TableCell>
                    <Badge variant={trade.side.includes('BUY') ? 'default' : 'secondary'}>
                      {trade.side}
                    </Badge>
                  </TableCell>
                  <TableCell>{trade.shares}</TableCell>
                  <TableCell>{trade.price}</TableCell>
                  <TableCell className="font-medium">{trade.cost}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
