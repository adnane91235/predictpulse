import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Plus, Edit, Copy, XCircle, CheckCircle } from 'lucide-react';

const mockMarkets = [
  { id: '1', title: '2024 Presidential Election Winner', category: 'Politics', status: 'Open', oi: '$450K', volume24h: '$82K', ends: '2024-11-05' },
  { id: '2', title: 'Bitcoin above $100K by EOY', category: 'Crypto', status: 'Open', oi: '$320K', volume24h: '$65K', ends: '2024-12-31' },
  { id: '3', title: 'Super Bowl 2025 Winner', category: 'Sports', status: 'Open', oi: '$280K', volume24h: '$48K', ends: '2025-02-09' },
  { id: '4', title: 'Fed Rate Decision March', category: 'Economy', status: 'Pending', oi: '$210K', volume24h: '$35K', ends: '2024-03-20' },
  { id: '5', title: 'Ethereum Merge Success', category: 'Crypto', status: 'Resolved', oi: '$0', volume24h: '$0', ends: '2023-09-15' },
];

export function MarketsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      Open: 'default',
      Pending: 'secondary',
      Resolved: 'outline',
      Cancelled: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Markets</h1>
          <p className="text-muted-foreground">Manage prediction markets</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Create Market
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search markets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="politics">Politics</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="crypto">Crypto</SelectItem>
                <SelectItem value="economy">Economy</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">Export CSV</Button>
          </div>
        </CardContent>
      </Card>

      {/* Markets Table */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Open Interest</TableHead>
                <TableHead>24h Volume</TableHead>
                <TableHead>Ends</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockMarkets.map((market) => (
                <TableRow key={market.id}>
                  <TableCell className="font-medium max-w-md truncate">{market.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{market.category}</Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(market.status)}</TableCell>
                  <TableCell>{market.oi}</TableCell>
                  <TableCell>{market.volume24h}</TableCell>
                  <TableCell>{market.ends}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Copy className="w-4 h-4" />
                      </Button>
                      {market.status === 'Open' && (
                        <Button variant="ghost" size="icon">
                          <XCircle className="w-4 h-4" />
                        </Button>
                      )}
                      {market.status === 'Pending' && (
                        <Button variant="ghost" size="icon">
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
