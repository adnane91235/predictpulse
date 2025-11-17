import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Search, Ban, UserCheck, DollarSign, Shield, Loader2, Download } from "lucide-react";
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
          role: newRole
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

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'OWNER': return 'default';
      case 'ADMIN': return 'default';
      case 'MOD': return 'secondary';
      default: return 'outline';
    }
  };

  const exportToCSV = () => {
    const headers = ['Username', 'Wallet Address', 'Balance', 'Role', 'Status', 'Created At'];
    const csvData = users.map(user => [
      user.username,
      user.wallet_address,
      usd(user.balance_usd),
      user.role,
      user.active_ban ? `Banned: ${user.active_ban.reason}` : 'Active',
      new Date(user.created_at).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Users exported to CSV');
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            placeholder="Search by username or wallet address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button type="submit" variant="default">Search</Button>
        <Button type="button" onClick={exportToCSV} variant="outline" disabled={users.length === 0}>
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Export CSV</span>
        </Button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-muted-foreground" size={32} />
        </div>
      ) : (
        <>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {user.wallet_address.slice(0, 8)}...{user.wallet_address.slice(-6)}
                    </TableCell>
                    <TableCell>${user.balance_usd.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                    </TableCell>
                    <TableCell>
                      {user.active_ban ? (
                        <Badge variant="destructive">Banned</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {user.active_ban ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUnbanUser(user)}
                            disabled={actionLoading}
                            className="gap-1"
                          >
                            <UserCheck size={14} />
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
                            className="gap-1"
                          >
                            <Ban size={14} />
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
                          className="gap-1"
                        >
                          <DollarSign size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedUser(user);
                            setNewRole(user.role);
                            setRoleDialogOpen(true);
                          }}
                          className="gap-1"
                        >
                          <Shield size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Showing {users.length} of {total} users
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={users.length < 20}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Ban Dialog */}
      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              Ban {selectedUser?.username}. This will prevent them from logging in and trading.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Enter reason for ban..."
              />
            </div>
            <div>
              <Label htmlFor="expiry">Expiry (optional)</Label>
              <Input
                id="expiry"
                type="datetime-local"
                value={banExpiry}
                onChange={(e) => setBanExpiry(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">Leave empty for permanent ban</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleBanUser} disabled={actionLoading || !banReason}>
              {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Ban User'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Balance Dialog */}
      <Dialog open={balanceDialogOpen} onOpenChange={setBalanceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Balance</DialogTitle>
            <DialogDescription>
              Adjust balance for {selectedUser?.username}. Current: ${selectedUser?.balance_usd.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="amount">Amount (use negative to subtract)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(e.target.value)}
                placeholder="e.g. 100 or -50"
              />
            </div>
            <div>
              <Label htmlFor="balance-reason">Reason</Label>
              <Textarea
                id="balance-reason"
                value={balanceReason}
                onChange={(e) => setBalanceReason(e.target.value)}
                placeholder="Enter reason for adjustment..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBalanceDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAdjustBalance} disabled={actionLoading || !balanceAmount || !balanceReason}>
              {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Adjust Balance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Change role for {selectedUser?.username}. Current: {selectedUser?.role}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="role">New Role</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">USER</SelectItem>
                  <SelectItem value="MOD">MOD</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                  <SelectItem value="OWNER">OWNER</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">Only OWNER can change roles</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleChangeRole} disabled={actionLoading || !newRole || newRole === selectedUser?.role}>
              {actionLoading ? <Loader2 className="animate-spin" size={16} /> : 'Change Role'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
