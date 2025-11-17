import React from "react";
import css from "./AdminSidebar.module.css";
import {
  TrendingUp,
  Users,
  DollarSign,
  Settings,
  BarChart3,
  LineChart,
  FileText,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";

type AdminTab = "overview" | "markets" | "users" | "analytics" | "finance" | "cms" | "disputes" | "system";

type Props = {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
};

type NavItem = {
  key: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { key: "overview", label: "Dashboard", icon: BarChart3 },
    ],
  },
  {
    title: "Management",
    items: [
      { key: "markets", label: "Markets", icon: TrendingUp },
      { key: "users", label: "Users", icon: Users },
      { key: "analytics", label: "Analytics", icon: LineChart },
    ],
  },
  {
    title: "Operations",
    items: [
      { key: "finance", label: "Finance", icon: DollarSign },
      { key: "cms", label: "CMS", icon: FileText },
      { key: "disputes", label: "Disputes", icon: AlertCircle },
    ],
  },
  {
    title: "System",
    items: [
      { key: "system", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminSidebar({ activeTab, onSelectTab }: Props) {
  return (
    <aside
      className={css.sidebarStatic}
      role="navigation"
      aria-label="Admin navigation"
    >
      {/* Header */}
      <div className={css.header}>
        <div className={css.brand}>
          <div className={css.brandIcon}>
            <BarChart3 className={css.icon} />
          </div>
          <div className={css.brandText}>
            <span className={css.brandName}>PredictPulse</span>
            <span className={css.brandLabel}>Admin Panel</span>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className={css.breadcrumbSection}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink 
                onClick={() => onSelectTab("overview")}
                className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors text-xs"
              >
                Admin
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight className="h-3 w-3" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium text-foreground text-xs">
                {activeTab === "overview" && "Overview"}
                {activeTab === "markets" && "Market Management"}
                {activeTab === "users" && "User Management"}
                {activeTab === "analytics" && "User Analytics"}
                {activeTab === "finance" && "Finance Dashboard"}
                {activeTab === "cms" && "Content Management"}
                {activeTab === "disputes" && "Disputes Management"}
                {activeTab === "system" && "System Settings"}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Navigation */}
      <nav className={css.nav}>
        {navSections.map((section) => (
          <div key={section.title} className={css.section}>
            <div className={css.sectionTitle}>{section.title}</div>
            <div className={css.items}>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    className={`${css.item} ${isActive ? css.itemActive : ""}`}
                    onClick={() => {
                      onSelectTab(item.key);
                    }}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className={css.itemIcon} />
                    <span className={css.itemLabel}>{item.label}</span>
                    {isActive && <ChevronRight className={css.itemChevron} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className={css.footer}>
        <div className={css.footerCard}>
          <div className={css.footerIcon}>💡</div>
          <div className={css.footerText}>
            <div className={css.footerTitle}>Need Help?</div>
            <div className={css.footerDesc}>Check our documentation</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
