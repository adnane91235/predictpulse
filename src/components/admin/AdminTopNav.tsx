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
    <nav className="sticky top-0 z-50 border-b border-border/30 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold text-base text-foreground">PredictPlus</div>
            <div className="text-[10px] text-muted-foreground">Admin Panel</div>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex items-center gap-2">
          {/* Overview - Direct Button */}
          {mainItems.map((item) => (
            <Button
              key={item.key}
              variant={active === item.key ? "default" : "ghost"}
              size="sm"
              onClick={() => onSelect(item.key)}
              className={`gap-2 ${
                active === item.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span className="hidden md:inline">{item.title}</span>
            </Button>
          ))}

          {/* Management Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant={managementItems.some(item => item.key === active) ? "default" : "ghost"}
                size="sm"
                className={`gap-2 ${
                  managementItems.some(item => item.key === active)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                <span className="hidden md:inline">Management</span>
                <ChevronDown className="h-3 w-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-48 bg-popover/95 backdrop-blur-xl border-border/50 shadow-xl z-[100]"
            >
              {managementItems.map((item) => (
                <DropdownMenuItem
                  key={item.key}
                  onClick={() => onSelect(item.key)}
                  className={`gap-2 cursor-pointer ${
                    active === item.key
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Operations Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant={operationsItems.some(item => item.key === active) ? "default" : "ghost"}
                size="sm"
                className={`gap-2 ${
                  operationsItems.some(item => item.key === active)
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <DollarSign className="h-4 w-4" />
                <span className="hidden md:inline">Operations</span>
                <ChevronDown className="h-3 w-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-48 bg-popover/95 backdrop-blur-xl border-border/50 shadow-xl z-[100]"
            >
              {operationsItems.map((item) => (
                <DropdownMenuItem
                  key={item.key}
                  onClick={() => onSelect(item.key)}
                  className={`gap-2 cursor-pointer ${
                    active === item.key
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* System - Direct Button */}
          {systemItems.map((item) => (
            <Button
              key={item.key}
              variant={active === item.key ? "default" : "ghost"}
              size="sm"
              onClick={() => onSelect(item.key)}
              className={`gap-2 ${
                active === item.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span className="hidden md:inline">{item.title}</span>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
