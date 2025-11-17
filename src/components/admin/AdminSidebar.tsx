import React from "react";
import { useLocation } from "react-router-dom";
import { TrendingUp, Users, DollarSign, Settings, BarChart3, LineChart, FileText, AlertCircle } from "lucide-react";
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
  { title: "Analytics", key: "analytics", icon: LineChart },
  { title: "Finance", key: "finance", icon: DollarSign },
  { title: "CMS", key: "cms", icon: FileText },
  { title: "Disputes", key: "disputes", icon: AlertCircle },
  { title: "System", key: "system", icon: Settings },
];

export function AdminSidebar({ active, onSelect }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  void location;

  return (
    <Sidebar 
      className={`${collapsed ? "w-16" : "w-64"} border-r border-border/40 bg-gradient-to-b from-background via-background to-muted/20`}
    >
      <div className="p-4 flex items-center justify-between border-b border-border/30">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold text-sm text-foreground">PredictPlus</div>
              <div className="text-[10px] text-muted-foreground">Admin</div>
            </div>
          </div>
        )}
        <SidebarTrigger className="h-8 w-8" />
      </div>
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="flex flex-row flex-wrap gap-2">
              {items.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton 
                    asChild 
                    onClick={() => onSelect(item.key)}
                    className={`
                      group relative overflow-hidden transition-all duration-200
                      ${active === item.key
                        ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-l-2 border-primary shadow-sm"
                        : "hover:bg-muted/50 text-muted-foreground hover:text-foreground border-l-2 border-transparent"
                      }
                    `}
                  >
                    <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium">
                      <item.icon className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${active === item.key ? 'text-primary' : ''}`} />
                      {!collapsed && <span className="truncate">{item.title}</span>}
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
