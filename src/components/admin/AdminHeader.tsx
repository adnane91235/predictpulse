import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RefreshCw, Merge, Search, Loader2 } from "lucide-react";

type AdminTab = "overview" | "markets" | "users" | "finance" | "system";

interface AdminHeaderProps {
  currentTab: AdminTab;
  onRefresh?: () => void;
  onMerge?: () => void;
  onSearch?: (query: string) => void;
  merging?: boolean;
  refreshing?: boolean;
}

export function AdminHeader({
  currentTab,
  onRefresh,
  onMerge,
  onSearch,
  merging = false,
  refreshing = false,
}: AdminHeaderProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/80 backdrop-blur-xl shadow-sm">
      <div className="container flex h-20 items-center justify-between px-8">
        {/* Left: Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Dashboard
          </h1>
        </div>

        {/* Right: Search & Actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search markets, users..."
              className="pl-9 w-[220px] lg:w-[320px] h-10 bg-background/50 border-border focus:border-primary transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          {/* Global Actions */}
          {onRefresh && (
            <Button
              variant="outline"
              size="default"
              onClick={onRefresh}
              disabled={refreshing}
              className="gap-2 h-10 px-4 bg-background/50 hover:bg-background border-border"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline font-medium">Refresh</span>
            </Button>
          )}

          {onMerge && (
            <Button
              variant="outline"
              size="default"
              onClick={onMerge}
              disabled={merging}
              className="gap-2 h-10 px-4 bg-background/50 hover:bg-background border-border"
            >
              {merging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Merge className="h-4 w-4" />}
              <span className="hidden md:inline font-medium">Merge Duplicates</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
