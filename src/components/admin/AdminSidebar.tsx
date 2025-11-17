import React from "react";
import css from "./AdminSidebar.module.css";
import { AdminTab } from "./AdminTopNav";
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

type Props = {
  isOpen: boolean;
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onClose: () => void;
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

export default function AdminSidebar({ isOpen, activeTab, onSelectTab, onClose }: Props) {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${css.backdrop} ${isOpen ? css.backdropVisible : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`${css.sidebar} ${isOpen ? css.sidebarOpen : ""}`}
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
                        onClose();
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
    </>
  );
}
