import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface Dispute {
  id: string;
  market_id: string;
  user_id: string;
  status: string;
  reason: string;
  notes: string | null;
  created_at: string;
  market: { id: string; title: string };
  user: { id: string; username: string };
}

export function DisputesManager() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('pending');
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchDisputes();
  }, [filter]);

  const fetchDisputes = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-disputes', {
        method: 'GET',
        body: { status: filter },
      });

      if (error) throw error;
      setDisputes(data.disputes || []);
    } catch (error) {
      console.error('Error fetching disputes:', error);
      toast.error('Failed to load disputes');
    } finally {
      setLoading(false);
    }
  };

  const handleTriage = async (disputeId: string) => {
    try {
      const { error } = await supabase.functions.invoke(`admin-disputes?id=${disputeId}&action=triage`, {
        method: 'POST',
        body: { notes: notes[disputeId] || null },
      });

      if (error) throw error;

      toast.success('Dispute marked for review');
      fetchDisputes();
    } catch (error) {
      console.error('Error triaging dispute:', error);
      toast.error('Failed to triage dispute');
    }
  };

  const handleResolve = async (disputeId: string, outcome: string) => {
    try {
      const { error } = await supabase.functions.invoke(`admin-disputes?id=${disputeId}&action=resolve`, {
        method: 'POST',
        body: { 
          outcome,
          notes: notes[disputeId] || null 
        },
      });

      if (error) throw error;

      toast.success('Dispute resolved');
      fetchDisputes();
    } catch (error) {
      console.error('Error resolving dispute:', error);
      toast.error('Failed to resolve dispute');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      pending: "default",
      under_review: "secondary",
      resolved: "secondary",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  if (loading) return <div>Loading disputes...</div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <Button
          variant={filter === 'pending' ? 'default' : 'outline'}
          onClick={() => setFilter('pending')}
        >
          Pending
        </Button>
        <Button
          variant={filter === 'under_review' ? 'default' : 'outline'}
          onClick={() => setFilter('under_review')}
        >
          Under Review
        </Button>
        <Button
          variant={filter === 'resolved' ? 'default' : 'outline'}
          onClick={() => setFilter('resolved')}
        >
          Resolved
        </Button>
        <Button
          variant={filter === '' ? 'default' : 'outline'}
          onClick={() => setFilter('')}
        >
          All
        </Button>
      </div>

      <div className="space-y-4">
        {disputes.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No disputes found
            </CardContent>
          </Card>
        ) : (
          disputes.map((dispute) => (
            <Card key={dispute.id}>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{dispute.market.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        By {dispute.user.username} • {new Date(dispute.created_at).toLocaleString()}
                      </p>
                    </div>
                    {getStatusBadge(dispute.status)}
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-1">Reason:</p>
                    <p className="text-sm">{dispute.reason}</p>
                  </div>
                  
                  {dispute.notes && (
                    <div>
                      <p className="text-sm font-medium mb-1">Notes:</p>
                      <p className="text-sm text-muted-foreground">{dispute.notes}</p>
                    </div>
                  )}
                  
                  {dispute.status === 'pending' && (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Add notes..."
                        value={notes[dispute.id] || ''}
                        onChange={(e) => setNotes({ ...notes, [dispute.id]: e.target.value })}
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleTriage(dispute.id)}>
                          Start Review
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleResolve(dispute.id, 'dismissed')}>
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {dispute.status === 'under_review' && (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Resolution notes..."
                        value={notes[dispute.id] || ''}
                        onChange={(e) => setNotes({ ...notes, [dispute.id]: e.target.value })}
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleResolve(dispute.id, 'upheld')}>
                          Uphold
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleResolve(dispute.id, 'dismissed')}>
                          Dismiss
                        </Button>
                      </div>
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
