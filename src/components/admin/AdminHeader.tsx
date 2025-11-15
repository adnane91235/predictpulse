import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Merge, Loader2, LogOut } from "lucide-react";

type AdminTab = "overview" | "markets" | "users" | "finance" | "system";

interface AdminHeaderProps {
  currentTab: AdminTab;
  onRefresh?: () => void;
  onMerge?: () => void;
  merging?: boolean;
  refreshing?: boolean;
}

export function AdminHeader({
  currentTab,
  onRefresh,
  onMerge,
  merging = false,
  refreshing = false,
}: AdminHeaderProps) {
  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage your platform</p>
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
