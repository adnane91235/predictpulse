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
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'markets', label: 'Markets', icon: BarChart3 },
  { id: 'trades', label: 'Trades', icon: TrendingUp },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'resolutions', label: 'Resolutions', icon: CheckCircle2 },
  { id: 'analytics', label: 'Analytics', icon: PieChart },
  { id: 'risk', label: 'Risk & Limits', icon: Shield },
  { id: 'cms', label: 'CMS', icon: FileText },
  { id: 'flags', label: 'Feature Flags', icon: Flag },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText },
  { id: 'developers', label: 'Developers', icon: FileCode },
];

export function AdminSidebar({ currentView, onNavigate }: AdminSidebarProps) {
  return (
    <aside className="fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-16 border-r border-glass-border/30 bg-background/50 backdrop-blur-xl overflow-y-auto">
      <nav className="flex flex-col items-center gap-1 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'group relative flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-200',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                  : 'text-muted-foreground hover:bg-glass/50 hover:text-foreground'
              )}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
              
              {/* Tooltip */}
              <div className="absolute left-full ml-2 px-2 py-1 bg-card/95 backdrop-blur-xl border border-glass-border/50 rounded-lg text-xs font-medium whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50">
                {item.label}
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
