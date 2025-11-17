import { 
  LayoutDashboard, 
  BarChart3, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  PieChart, 
  Shield, 
  FileText, 
  Flag, 
  Settings, 
  FileCode, 
  ScrollText 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminSidebarProps {
  isOpen: boolean;
  currentView: string;
  onNavigate: (view: string) => void;
}

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'main' },
  { id: 'markets', label: 'Markets', icon: BarChart3, section: 'main' },
  { id: 'trades', label: 'Trades', icon: TrendingUp, section: 'main' },
  { id: 'users', label: 'Users', icon: Users, section: 'main' },
  { id: 'resolutions', label: 'Resolutions', icon: CheckCircle2, section: 'operations' },
  { id: 'analytics', label: 'Analytics', icon: PieChart, section: 'operations' },
  { id: 'risk', label: 'Risk & Limits', icon: Shield, section: 'operations' },
  { id: 'cms', label: 'CMS', icon: FileText, section: 'content' },
  { id: 'flags', label: 'Feature Flags', icon: Flag, section: 'content' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'system' },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText, section: 'system' },
  { id: 'developers', label: 'Developers', icon: FileCode, section: 'system' },
];

const sections = [
  { id: 'main', label: 'Main' },
  { id: 'operations', label: 'Operations' },
  { id: 'content', label: 'Content' },
  { id: 'system', label: 'System' },
];

export function AdminSidebar({ isOpen, currentView, onNavigate }: AdminSidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => onNavigate(currentView)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-40 h-screen w-64 border-r border-border/50 bg-card/50 backdrop-blur-xl transition-transform duration-300 overflow-y-auto',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full pt-20 lg:pt-4">
          <nav className="flex-1 px-3 py-4 space-y-6">
            {sections.map((section) => (
              <div key={section.id}>
                <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {section.label}
                </h3>
                <div className="space-y-1">
                  {navItems
                    .filter((item) => item.section === section.id)
                    .map((item) => {
                      const Icon = item.icon;
                      const isActive = currentView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => onNavigate(item.id)}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                            isActive
                              ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                          )}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
