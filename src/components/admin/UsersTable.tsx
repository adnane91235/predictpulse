import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Search, Ban, UserCheck, DollarSign, Shield, Loader2, Download, Users } from "lucide-react";
import { usd } from "@/lib/format";

interface User {
  id: string;
  username: string;
  wallet_address: string;
  balance_usd: number;
  role: string;
  created_at: string;
  active_ban?: {
    reason: string;
    expires_at: string | null;
  };
}

export function UsersTable({ accessToken }: { accessToken: string }) {
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
  const [actionLoading, setActionLoading] = React.useState(false);

  // Ban dialog
  const [banDialogOpen, setBanDialogOpen] = React.useState(false);
  const [banReason, setBanReason] = React.useState("");
  const [banExpiry, setBanExpiry] = React.useState("");

  // Balance dialog
  const [balanceDialogOpen, setBalanceDialogOpen] = React.useState(false);
  const [balanceAmount, setBalanceAmount] = React.useState("");
  const [balanceReason, setBalanceReason] = React.useState("");

  // Role dialog
  const [roleDialogOpen, setRoleDialogOpen] = React.useState(false);
  const [newRole, setNewRole] = React.useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { search, page, limit: 20 },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleBanUser = async () => {
    if (!selectedUser || !banReason) return;
    
    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-ban-user', {
        body: {
          userId: selectedUser.id,
          reason: banReason,
          expiresAt: banExpiry || null
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      toast.success(data.message);
      setBanDialogOpen(false);
      setBanReason("");
      setBanExpiry("");
      fetchUsers();
    } catch (error: any) {
      console.error('Error banning user:', error);
      toast.error(error.message || 'Failed to ban user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnbanUser = async (user: User) => {
    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-unban-user', {
        body: { userId: user.id },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      toast.success(data.message);
      fetchUsers();
    } catch (error: any) {
      console.error('Error unbanning user:', error);
      toast.error(error.message || 'Failed to unban user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAdjustBalance = async () => {
    if (!selectedUser || !balanceAmount || !balanceReason) return;

    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-adjust-balance', {
        body: {
          userId: selectedUser.id,
          amount: parseFloat(balanceAmount),
          reason: balanceReason
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      toast.success(data.message);
      setBalanceDialogOpen(false);
      setBalanceAmount("");
      setBalanceReason("");
      fetchUsers();
    } catch (error: any) {
      console.error('Error adjusting balance:', error);
      toast.error(error.message || 'Failed to adjust balance');
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeRole = async () => {
    if (!selectedUser || !newRole) return;

    setActionLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-change-role', {
        body: {
          userId: selectedUser.id,
          newRole: newRole
        },
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (error) throw error;

      toast.success(data.message);
      setRoleDialogOpen(false);
      setNewRole("");
      fetchUsers();
    } catch (error: any) {
      console.error('Error changing role:', error);
      toast.error(error.message || 'Failed to change role');
    } finally {
      setActionLoading(false);
    }
  };

  const exportUsers = () => {
    const csv = [
      ['Username', 'Wallet', 'Balance', 'Role', 'Joined', 'Status'],
      ...users.map(u => [
        u.username,
        u.wallet_address,
        u.balance_usd.toString(),
        u.role,
        new Date(u.created_at).toISOString(),
        u.active_ban ? 'Banned' : 'Active'
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Premium Search Bar */}
      <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur p-6">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search users by username or wallet address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 border-border/40 bg-background/50 backdrop-blur rounded-xl focus-visible:ring-primary/30"
            />
          </div>
          <Button type="submit" size="lg" className="rounded-xl px-6">
            Search
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            size="lg"
            onClick={exportUsers}
            className="rounded-xl px-6"
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </form>
      </Card>

      {/* Premium Table Card */}
      <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/40 bg-muted/20 hover:bg-muted/30">
              <TableHead className="font-semibold text-foreground/90">User</TableHead>
              <TableHead className="font-semibold text-foreground/90">Wallet</TableHead>
              <TableHead className="font-semibold text-foreground/90">Balance</TableHead>
              <TableHead className="font-semibold text-foreground/90">Role</TableHead>
              <TableHead className="font-semibold text-foreground/90">Joined</TableHead>
              <TableHead className="font-semibold text-foreground/90">Status</TableHead>
              <TableHead className="text-right font-semibold text-foreground/90">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Loading users...</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-16">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center">
                      <Users className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                    <p className="text-muted-foreground">No users found</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} className="border-border/30 hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">{user.username}</TableCell>
                  <TableCell>
                    <code className="px-2 py-1 rounded-md bg-muted/50 text-xs font-mono">
                      {user.wallet_address.slice(0, 6)}...{user.wallet_address.slice(-4)}
                    </code>
                  </TableCell>
                  <TableCell className="font-semibold">{usd(user.balance_usd)}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={user.role === 'OWNER' ? 'default' : 'secondary'}
                      className="rounded-lg"
                    >
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(user.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {user.active_ban ? (
                      <Badge variant="destructive" className="rounded-lg">Banned</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20 rounded-lg">
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {user.active_ban ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnbanUser(user)}
                        disabled={actionLoading}
                        className="rounded-lg"
                      >
                        <UserCheck className="mr-1 h-3 w-3" />
                        Unban
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUser(user);
                          setBanDialogOpen(true);
                        }}
                        disabled={actionLoading}
                        className="rounded-lg"
                      >
                        <Ban className="mr-1 h-3 w-3" />
                        Ban
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(user);
                        setBalanceDialogOpen(true);
                      }}
                      disabled={actionLoading}
                      className="rounded-lg"
                    >
                      <DollarSign className="mr-1 h-3 w-3" />
                      Balance
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedUser(user);
                        setRoleDialogOpen(true);
                      }}
                      disabled={actionLoading}
                      className="rounded-lg"
                    >
                      <Shield className="mr-1 h-3 w-3" />
                      Role
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Premium Pagination */}
      <Card className="border-border/40 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{(page - 1) * 20 + 1}</span> to{' '}
            <span className="font-semibold text-foreground">{Math.min(page * 20, total)}</span> of{' '}
            <span className="font-semibold text-foreground">{total}</span> users
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-xl"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              onClick={() => setPage(p => p + 1)}
              disabled={page * 20 >= total}
              className="rounded-xl"
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Ban Dialog */}
      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent className="border-border/40">
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              Restrict {selectedUser?.username} from accessing the platform
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="ban-reason">Reason</Label>
              <Textarea
                id="ban-reason"
                placeholder="Enter reason for ban..."
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="ban-expiry">Expiry (Optional)</Label>
              <Input
                id="ban-expiry"
                type="datetime-local"
                value={banExpiry}
                onChange={(e) => setBanExpiry(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleBanUser}
              disabled={!banReason || actionLoading}
            >
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Ban User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Balance Dialog */}
      <Dialog open={balanceDialogOpen} onOpenChange={setBalanceDialogOpen}>
        <DialogContent className="border-border/40">
          <DialogHeader>
            <DialogTitle>Adjust Balance</DialogTitle>
            <DialogDescription>
              Modify {selectedUser?.username}'s account balance
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="balance-amount">Amount (USD)</Label>
              <Input
                id="balance-amount"
                type="number"
                step="0.01"
                placeholder="Enter amount (positive or negative)"
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="balance-reason">Reason</Label>
              <Textarea
                id="balance-reason"
                placeholder="Enter reason for adjustment..."
                value={balanceReason}
                onChange={(e) => setBalanceReason(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBalanceDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAdjustBalance}
              disabled={!balanceAmount || !balanceReason || actionLoading}
            >
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Adjust Balance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent className="border-border/40">
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Update {selectedUser?.username}'s platform role
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="role">New Role</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="MOD">Moderator</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="OWNER">Owner</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleChangeRole}
              disabled={!newRole || actionLoading}
            >
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Change Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
