import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BalanceAdjustment {
  id: string;
  user_id: string;
  amount_usd: number;
  reason: string;
  status: string;
  created_at: string;
  user: { username: string };
  creator: { username: string };
  approver: { username: string } | null;
}

export function BalanceAdjustments() {
  const [adjustments, setAdjustments] = useState<BalanceAdjustment[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    user_id: "",
    amount_usd: "",
    reason: "",
  });

  useEffect(() => {
    fetchAdjustments();
  }, []);

  const fetchAdjustments = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-balance-adjustments', {
        method: 'GET',
      });

      if (error) throw error;
      setAdjustments(data.adjustments || []);
    } catch (error) {
      console.error('Error fetching adjustments:', error);
      toast.error('Failed to load adjustments');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const { error } = await supabase.functions.invoke('admin-balance-adjustments', {
        method: 'POST',
        body: {
          user_id: formData.user_id,
          amount_usd: parseFloat(formData.amount_usd),
          reason: formData.reason,
        },
      });

      if (error) throw error;

      toast.success('Adjustment created (pending approval)');
      setFormData({ user_id: "", amount_usd: "", reason: "" });
      fetchAdjustments();
    } catch (error) {
      console.error('Error creating adjustment:', error);
      toast.error('Failed to create adjustment');
    } finally {
      setCreating(false);
    }
  };

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this balance adjustment?')) return;

    try {
      const { error } = await supabase.functions.invoke(`admin-balance-adjustments?id=${id}&action=approve`, {
        method: 'POST',
      });

      if (error) throw error;

      toast.success('Adjustment approved');
      fetchAdjustments();
    } catch (error) {
      console.error('Error approving adjustment:', error);
      toast.error('Failed to approve adjustment');
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('Reject this balance adjustment?')) return;

    try {
      const { error } = await supabase.functions.invoke(`admin-balance-adjustments?id=${id}&action=reject`, {
        method: 'POST',
      });

      if (error) throw error;

      toast.success('Adjustment rejected');
      fetchAdjustments();
    } catch (error) {
      console.error('Error rejecting adjustment:', error);
      toast.error('Failed to reject adjustment');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      pending: "default",
      approved: "secondary",
      rejected: "destructive",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  if (loading) return <div>Loading adjustments...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Balance Adjustment</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="text-sm font-medium">User ID</label>
              <Input
                value={formData.user_id}
                onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                placeholder="User UUID"
                required
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Amount (USD)</label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount_usd}
                onChange={(e) => setFormData({ ...formData, amount_usd: e.target.value })}
                placeholder="Can be negative"
                required
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Reason</label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Explain why this adjustment is needed"
                rows={3}
                required
              />
            </div>
            
            <Button type="submit" disabled={creating} variant="default">
              <Plus className="w-4 h-4" />
              {creating ? 'Creating...' : 'Create Adjustment'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Recent Adjustments</h3>
        {adjustments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No adjustments yet</p>
        ) : (
          adjustments.map((adj) => (
            <Card key={adj.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{adj.user.username}</span>
                      {getStatusBadge(adj.status)}
                    </div>
                    <p className="text-2xl font-bold">${adj.amount_usd.toFixed(2)}</p>
                    <p className="text-sm">{adj.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      Created by {adj.creator.username} • {new Date(adj.created_at).toLocaleString()}
                    </p>
                    {adj.approver && (
                      <p className="text-xs text-muted-foreground">
                        {adj.status === 'approved' ? 'Approved' : 'Rejected'} by {adj.approver.username}
                      </p>
                    )}
                  </div>
                  {adj.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="default" onClick={() => handleApprove(adj.id)}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleReject(adj.id)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
