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
import { Search, Download, FileText } from 'lucide-react';

const mockLogs = [
  { id: '1', timestamp: '2024-01-15 14:32', user: 'admin@predictplus.io', action: 'RESOLVE_MARKET', entity: 'Market #2024-001', details: 'Resolved to YES' },
  { id: '2', timestamp: '2024-01-15 13:15', user: 'admin@predictplus.io', action: 'BAN_USER', entity: 'User @spammer123', details: 'Reason: Spam' },
  { id: '3', timestamp: '2024-01-15 12:00', user: 'admin@predictplus.io', action: 'ADJUST_BALANCE', entity: 'User @trader456', details: '+$100 compensation' },
  { id: '4', timestamp: '2024-01-15 10:30', user: 'admin@predictplus.io', action: 'CREATE_MARKET', entity: 'Market #2024-002', details: 'Super Bowl 2025' },
];

export function AuditPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const getActionBadge = (action: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      RESOLVE_MARKET: 'default',
      CREATE_MARKET: 'secondary',
      BAN_USER: 'destructive',
      ADJUST_BALANCE: 'secondary',
    };
    return <Badge variant={variants[action] || 'default'} className="text-xs">{action}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">Track all admin actions</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="w-3 h-3" />
          Export CSV
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-card/30 backdrop-blur-md border-white/5">
        <CardContent className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search logs by user, action, or entity..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-black/20 border-white/5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card className="bg-card/30 backdrop-blur-md border-white/5">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-xs">Timestamp</TableHead>
                <TableHead className="text-xs">Admin User</TableHead>
                <TableHead className="text-xs">Action</TableHead>
                <TableHead className="text-xs">Entity</TableHead>
                <TableHead className="text-xs">Details</TableHead>
                <TableHead className="text-right text-xs">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockLogs.map((log) => (
                <TableRow key={log.id} className="border-white/5">
                  <TableCell className="font-mono text-xs">{log.timestamp}</TableCell>
                  <TableCell className="text-xs">{log.user}</TableCell>
                  <TableCell>{getActionBadge(log.action)}</TableCell>
                  <TableCell className="font-medium text-xs">{log.entity}</TableCell>
                  <TableCell className="max-w-xs truncate text-xs">{log.details}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <FileText className="w-3.5 h-3.5" />
                    </Button>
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
