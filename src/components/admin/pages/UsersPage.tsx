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
import { Search, Ban, DollarSign, Eye } from 'lucide-react';

const mockUsers = [
  { id: '1', created: '2024-01-10', username: '@trader123', wallet: '0x1234...5678', lastLogin: '2024-01-15 14:32', balance: '$1,250', positions: 8, flags: [] },
  { id: '2', created: '2024-01-08', username: '@crypto_bull', wallet: '0xabcd...efgh', lastLogin: '2024-01-15 13:15', balance: '$3,420', positions: 12, flags: ['High Volume'] },
  { id: '3', created: '2024-01-05', username: '@whale_watcher', wallet: '0x9876...4321', lastLogin: '2024-01-15 12:00', balance: '$8,900', positions: 24, flags: ['Whale'] },
  { id: '4', created: '2023-12-20', username: '@day_trader', wallet: '0xfedc...ba98', lastLogin: '2024-01-14 18:45', balance: '$580', positions: 4, flags: [] },
];

export function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Users</h1>
          <p className="text-muted-foreground">Manage platform users</p>
        </div>
      </div>

      {/* Search */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search users by username, wallet, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Created</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Wallet</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Positions</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-mono text-sm">{user.created}</TableCell>
                  <TableCell className="font-medium">{user.username}</TableCell>
                  <TableCell className="font-mono text-sm">{user.wallet}</TableCell>
                  <TableCell className="font-mono text-sm">{user.lastLogin}</TableCell>
                  <TableCell>{user.balance}</TableCell>
                  <TableCell>{user.positions}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {user.flags.map((flag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {flag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" title="View Details">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" title="Adjust Balance">
                        <DollarSign className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" title="Ban User">
                        <Ban className="w-4 h-4" />
                      </Button>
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
