import React from "react";
import { useLocation } from "react-router-dom";
import { TrendingUp, Users, DollarSign, Settings, BarChart3 } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

type AdminTab = "overview" | "markets" | "users" | "finance" | "system";

interface AdminSidebarProps {
  active: AdminTab;
  onSelect: (tab: AdminTab) => void;
}

const items: { title: string; key: AdminTab; icon: any }[] = [
  { title: "Overview", key: "overview", icon: BarChart3 },
  { title: "Markets", key: "markets", icon: TrendingUp },
  { title: "Users", key: "users", icon: Users },
  { title: "Finance", key: "finance", icon: DollarSign },
  { title: "System", key: "system", icon: Settings },
];

export function AdminSidebar({ active, onSelect }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  void location;

  return (
    <Sidebar className={collapsed ? "w-14" : "w-64"}>
      <div className="px-2 py-2 flex items-center justify-end">
        <SidebarTrigger className="m-1" />
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.key}>
                  <SidebarMenuButton asChild onClick={() => onSelect(item.key)}>
                    <button
                      className={
                        "flex items-center gap-2 w-full rounded-md px-2 py-2 text-sm transition-colors " +
                        (active === item.key
                          ? "bg-muted text-primary font-medium"
                          : "hover:bg-muted/50")
                      }
                    >
                      <item.icon className="h-4 w-4" />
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
