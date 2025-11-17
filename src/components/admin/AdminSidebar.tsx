import React from "react";
import { useLocation } from "react-router-dom";
import { TrendingUp, Users, DollarSign, Settings, BarChart3, LineChart } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

export type AdminTab = "overview" | "markets" | "users" | "analytics" | "finance" | "system" | "cms" | "disputes";

interface AdminSidebarProps {
  active: AdminTab;
  onSelect: (tab: AdminTab) => void;
}

const items: { title: string; key: AdminTab; icon: any }[] = [
  { title: "Overview", key: "overview", icon: BarChart3 },
  { title: "Markets", key: "markets", icon: TrendingUp },
  { title: "Users", key: "users", icon: Users },
  { title: "Market Analytics", key: "analytics", icon: LineChart },
  { title: "Finance", key: "finance", icon: DollarSign },
  { title: "CMS", key: "cms", icon: Settings },
  { title: "Disputes", key: "disputes", icon: Settings },
  { title: "System", key: "system", icon: Settings },
];

export function AdminSidebar({ active, onSelect }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  void location;

  return (
    <Sidebar className={collapsed ? "w-16" : "w-64"}>
      <div className="p-4 flex items-center justify-between border-b border-border/50">
        {!collapsed && <span className="font-semibold text-sm text-muted-foreground">NAVIGATION</span>}
        <SidebarTrigger />
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 p-2">
              {items.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton 
                    asChild 
                    onClick={() => onSelect(item.key)}
                    className={
                      active === item.key
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "hover:bg-muted"
                    }
                  >
                    <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all">
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
