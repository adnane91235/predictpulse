import React from "react";
import { TrendingUp, Users, DollarSign, Settings, BarChart3, LineChart, FileText, AlertCircle, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export type AdminTab = "overview" | "markets" | "users" | "analytics" | "finance" | "system" | "cms" | "disputes";

interface AdminTopNavProps {
  active: AdminTab;
  onSelect: (tab: AdminTab) => void;
}

const mainItems = [
  { title: "Overview", key: "overview" as AdminTab, icon: BarChart3 },
];

const managementItems = [
  { title: "Markets", key: "markets" as AdminTab, icon: TrendingUp },
  { title: "Users", key: "users" as AdminTab, icon: Users },
  { title: "Analytics", key: "analytics" as AdminTab, icon: LineChart },
];

const operationsItems = [
  { title: "Finance", key: "finance" as AdminTab, icon: DollarSign },
  { title: "CMS", key: "cms" as AdminTab, icon: FileText },
  { title: "Disputes", key: "disputes" as AdminTab, icon: AlertCircle },
];

const systemItems = [
  { title: "System", key: "system" as AdminTab, icon: Settings },
];

export function AdminTopNav({ active, onSelect }: AdminTopNavProps) {
  return (
    <nav className="sticky top-0 z-50 border-b border-border/20 bg-background/95 backdrop-blur-xl shadow-lg">
      <div className="flex h-14 items-center justify-between px-6 max-w-[1800px] mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary via-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
            <BarChart3 className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex items-baseline gap-2">
            <div className="font-bold text-base text-foreground tracking-tight">PredictPlus</div>
            <div className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary">Admin</div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex items-center gap-1">
          {/* Overview - Direct Button */}
          {mainItems.map((item) => (
            <Button
              key={item.key}
              variant={active === item.key ? "default" : "ghost"}
              size="sm"
              onClick={() => onSelect(item.key)}
              className={`gap-2 h-9 px-4 ${
                active === item.key
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline text-xs font-medium">{item.title}</span>
            </Button>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant={managementItems.some(item => item.key === active) ? "default" : "ghost"}
                size="sm"
                className={`gap-2 h-9 px-4 ${
                  managementItems.some(item => item.key === active)
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                <span className="hidden md:inline text-xs font-medium">Management</span>
                <ChevronDown className="h-3 w-3 ml-0.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-52 bg-popover/98 backdrop-blur-xl border-border/40 shadow-2xl z-[100] p-1"
            >
              {managementItems.map((item) => (
                <DropdownMenuItem
                  key={item.key}
                  onClick={() => onSelect(item.key)}
                  className={`gap-3 cursor-pointer rounded-md py-2.5 px-3 ${
                    active === item.key
                      ? "bg-primary/15 text-primary font-medium"
                      : "hover:bg-muted/80"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm">{item.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant={operationsItems.some(item => item.key === active) ? "default" : "ghost"}
                size="sm"
                className={`gap-2 h-9 px-4 ${
                  operationsItems.some(item => item.key === active)
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <DollarSign className="h-3.5 w-3.5" />
                <span className="hidden md:inline text-xs font-medium">Operations</span>
                <ChevronDown className="h-3 w-3 ml-0.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-52 bg-popover/98 backdrop-blur-xl border-border/40 shadow-2xl z-[100] p-1"
            >
              {operationsItems.map((item) => (
                <DropdownMenuItem
                  key={item.key}
                  onClick={() => onSelect(item.key)}
                  className={`gap-3 cursor-pointer rounded-md py-2.5 px-3 ${
                    active === item.key
                      ? "bg-primary/15 text-primary font-medium"
                      : "hover:bg-muted/80"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm">{item.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {systemItems.map((item) => (
            <Button
              key={item.key}
              variant={active === item.key ? "default" : "ghost"}
              size="sm"
              onClick={() => onSelect(item.key)}
              className={`gap-2 h-9 px-4 ${
                active === item.key
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline text-xs font-medium">{item.title}</span>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
