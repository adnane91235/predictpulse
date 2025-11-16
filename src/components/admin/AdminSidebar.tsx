import React from "react";
import { useLocation } from "react-router-dom";
import { TrendingUp, Users, DollarSign, Settings, BarChart3, ChevronRight, Layers, FileText, Table } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

const dashboardItems = [
  { title: "Default", key: "overview" as AdminTab, icon: BarChart3 },
];

const navigationItems = [
  { title: "Markets", key: "markets" as AdminTab, icon: TrendingUp },
  { title: "Users", key: "users" as AdminTab, icon: Users, badge: "NEW" },
];

const uiElements = [
  { title: "Finance", key: "finance" as AdminTab, icon: DollarSign },
];

const systemItems = [
  { title: "System", key: "system" as AdminTab, icon: Settings, badge: "1200" },
];

export function AdminSidebar({ active, onSelect }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  void location;

  const renderMenuItem = (item: any) => (
    <SidebarMenuItem key={item.key}>
      <SidebarMenuButton 
        asChild 
        onClick={() => onSelect(item.key)}
        className={
          active === item.key
            ? "bg-primary/10 text-primary border-l-2 border-primary"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        }
      >
        <button className="flex items-center justify-between w-full px-3 py-2 text-sm font-medium transition-all">
          <div className="flex items-center gap-3">
            <item.icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{item.title}</span>}
          </div>
          {!collapsed && item.badge && (
            <Badge variant={item.badge === "NEW" ? "default" : "secondary"} className="text-xs px-1.5 py-0">
              {item.badge}
            </Badge>
          )}
          {!collapsed && <ChevronRight className="h-3 w-3 opacity-50" />}
        </button>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar className={`${collapsed ? "w-16" : "w-64"} bg-[#3A4F66] border-r-0 text-white`}>
      <div className="p-4 flex items-center gap-2 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg bg-primary/90 flex items-center justify-center">
          <span className="text-white font-bold text-sm">P</span>
        </div>
        {!collapsed && <span className="font-semibold text-lg text-white">PredictMarket</span>}
      </div>
      
      <SidebarContent className="bg-[#3A4F66]">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 text-xs font-semibold uppercase px-3 py-2">
            {!collapsed && "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-2">
              {dashboardItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 text-xs font-semibold uppercase px-3 py-2">
            {!collapsed && "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-2">
              {navigationItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 text-xs font-semibold uppercase px-3 py-2">
            {!collapsed && "UI Element"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-2">
              {uiElements.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 text-xs font-semibold uppercase px-3 py-2">
            {!collapsed && "Forms"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-2">
              {systemItems.map(renderMenuItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
