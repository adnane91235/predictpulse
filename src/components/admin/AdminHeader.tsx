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
    <header className="sticky top-0 z-10 border-b border-border/30 bg-background/80 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted-foreground">
            {tabLabels[currentTab]}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
              className="h-8 gap-2 text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-xs">Refresh</span>
            </Button>
          )}

          {onMerge && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onMerge}
              disabled={merging}
              className="h-8 gap-2 text-muted-foreground hover:text-foreground"
            >
              {merging ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Merge className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline text-xs">Merge</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
