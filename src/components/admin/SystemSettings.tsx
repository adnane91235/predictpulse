import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Save } from "lucide-react";

export function SystemSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-settings', {
        method: 'GET',
      });

      if (error) throw error;
      setSettings(data || {});
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase.functions.invoke('admin-settings', {
        method: 'PUT',
        body: settings,
      });

      if (error) throw error;

      toast.success('Settings saved');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value });
  };

  const addSetting = () => {
    const key = prompt('Enter setting key:');
    if (key && !settings[key]) {
      setSettings({ ...settings, [key]: '' });
    }
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Button onClick={addSetting} variant="outline" size="sm">
          Add Setting
        </Button>
        <Button onClick={handleSave} disabled={saving} variant="default">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All'}
        </Button>
      </div>

      <div className="space-y-4">
        {Object.keys(settings).length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No settings configured. Click "Add Setting" to create one.
          </p>
        ) : (
          Object.entries(settings).map(([key, value]) => (
            <div key={key} className="grid grid-cols-[200px_1fr] gap-4 items-center">
              <label className="text-sm font-medium">{key}</label>
              <Input
                value={value}
                onChange={(e) => updateSetting(key, e.target.value)}
                placeholder="Enter value"
              />
            </div>
          ))
        )}
      </div>

      <div className="text-sm text-muted-foreground space-y-1">
        <p><strong>Common Settings:</strong></p>
        <ul className="list-disc list-inside ml-4">
          <li>platform_fee_percent - Trading fee percentage (e.g., "2.5")</li>
          <li>min_trade_amount - Minimum trade amount in USD</li>
          <li>max_trade_amount - Maximum trade amount in USD</li>
          <li>maintenance_mode - Enable/disable platform ("true"/"false")</li>
          <li>new_user_bonus - Signup bonus amount in USD</li>
        </ul>
      </div>
    </div>
  );
}
