import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Trash2, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Banner {
  id: string;
  slot: string;
  title: string;
  body: string;
  start_at: string;
  end_at: string;
  is_active: boolean;
}

export function BannersManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    slot: "hero",
    title: "",
    body: "",
    start_at: new Date().toISOString().slice(0, 16),
    end_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    is_active: true,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-banners', {
        method: 'GET',
      });

      if (error) throw error;
      setBanners(data.banners || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const method = editing ? 'PATCH' : 'POST';
      const url = editing ? `?id=${editing}` : '';
      
      const { error } = await supabase.functions.invoke(`admin-banners${url}`, {
        method,
        body: formData,
      });

      if (error) throw error;

      toast.success(editing ? 'Banner updated' : 'Banner created');
      fetchBanners();
      resetForm();
    } catch (error) {
      console.error('Error saving banner:', error);
      toast.error('Failed to save banner');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this banner?')) return;

    try {
      const { error } = await supabase.functions.invoke('admin-banners?id=' + id, {
        method: 'DELETE',
      });

      if (error) throw error;

      toast.success('Banner deleted');
      fetchBanners();
    } catch (error) {
      console.error('Error deleting banner:', error);
      toast.error('Failed to delete banner');
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditing(banner.id);
    setFormData({
      slot: banner.slot,
      title: banner.title,
      body: banner.body,
      start_at: new Date(banner.start_at).toISOString().slice(0, 16),
      end_at: new Date(banner.end_at).toISOString().slice(0, 16),
      is_active: banner.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      slot: "hero",
      title: "",
      body: "",
      start_at: new Date().toISOString().slice(0, 16),
      end_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      is_active: true,
    });
  };

  if (loading) return <div>Loading banners...</div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{editing ? 'Edit Banner' : 'Create Banner'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Slot</label>
                <Input
                  value={formData.slot}
                  onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                  placeholder="hero, sidebar, etc."
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Active</label>
                <select
                  className="w-full h-10 px-3 rounded-md border bg-background"
                  value={formData.is_active ? 'true' : 'false'}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'true' })}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Body</label>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                rows={3}
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="datetime-local"
                  value={formData.start_at}
                  onChange={(e) => setFormData({ ...formData, start_at: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">End Date</label>
                <Input
                  type="datetime-local"
                  value={formData.end_at}
                  onChange={(e) => setFormData({ ...formData, end_at: e.target.value })}
                  required
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button type="submit" variant="default">
                <Plus className="w-4 h-4" />
                {editing ? 'Update' : 'Create'}
              </Button>
              {editing && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {banners.map((banner) => (
          <Card key={banner.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium px-2 py-1 bg-muted rounded">{banner.slot}</span>
                    {banner.is_active && (
                      <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded">Active</span>
                    )}
                  </div>
                  <h3 className="font-semibold">{banner.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{banner.body}</p>
                  <div className="text-xs text-muted-foreground mt-2">
                    {new Date(banner.start_at).toLocaleString()} → {new Date(banner.end_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => handleEdit(banner)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(banner.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
