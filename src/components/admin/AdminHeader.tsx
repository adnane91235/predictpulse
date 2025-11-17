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

import { type AdminTab } from "./AdminTopNav";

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
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          )}

          {onMerge && (
            <Button
              variant="outline"
              size="sm"
              onClick={onMerge}
              disabled={merging}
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
