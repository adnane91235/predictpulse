import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Merge, Loader2, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { type AdminTab } from "./AdminSidebar";

interface AdminHeaderProps {
  currentTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onRefresh?: () => void;
  onMerge?: () => void;
  merging?: boolean;
  refreshing?: boolean;
}

export function AdminHeader({
  currentTab,
  onTabChange,
  onRefresh,
  onMerge,
  merging = false,
  refreshing = false,
}: AdminHeaderProps) {
  const tabLabels: Record<AdminTab, string> = {
    overview: "Overview",
    markets: "Markets",
    users: "Users",
    analytics: "Market Analytics",
    finance: "Finance",
    cms: "CMS",
    disputes: "Disputes",
    system: "System"
  };
  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">Manage your platform</p>
          </div>
          
          {/* Quick Category Filter */}
          <Select value={currentTab} onValueChange={(value) => onTabChange(value as AdminTab)}>
            <SelectTrigger className="w-[180px] bg-card">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
              <SelectItem value="overview">📊 Overview</SelectItem>
              <SelectItem value="markets">🎯 Markets</SelectItem>
              <SelectItem value="users">👥 Users</SelectItem>
              <SelectItem value="analytics">📈 Market Analytics</SelectItem>
              <SelectItem value="finance">💰 Finance</SelectItem>
              <SelectItem value="system">⚙️ System</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          )}

          {onMerge && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMerge}
              disabled={merging}
              className="gap-2"
            >
              {merging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Merge className="h-4 w-4" />}
              <span className="hidden sm:inline">Merge</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
