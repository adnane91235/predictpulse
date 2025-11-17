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
    <aside className="fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-14 border-r border-border/30 bg-card overflow-y-auto">
      <nav className="flex flex-col items-center gap-0.5 p-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'group relative flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
              title={item.label}
            >
              <Icon className="w-4 h-4" />
              
              {/* Tooltip */}
              <div className="absolute left-full ml-2 px-2 py-1 bg-card border border-border rounded-md text-xs font-medium whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50">
                {item.label}
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
