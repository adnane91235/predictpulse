import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard,
  TrendingUp,
  Activity,
  Users,
  Gavel,
  BarChart3,
  Shield,
  FileText,
  Flag,
  Settings,
  FileSearch,
  Code
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminSidebarProps {
  isOpen: boolean;
  currentView: string;
  onNavigate: (view: string) => void;
}

const menuItems = [
  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
  { id: 'markets', icon: TrendingUp, label: 'Markets' },
  { id: 'trades', icon: Activity, label: 'Trades' },
  { id: 'users', icon: Users, label: 'Users' },
  { id: 'resolutions', icon: Gavel, label: 'Resolutions' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  { id: 'risk', icon: Shield, label: 'Risk & Limits' },
  { id: 'cms', icon: FileText, label: 'CMS' },
  { id: 'flags', icon: Flag, label: 'Feature Flags' },
  { id: 'settings', icon: Settings, label: 'Settings' },
  { id: 'audit', icon: FileSearch, label: 'Audit Logs' },
  { id: 'developers', icon: Code, label: 'Developers' },
];

export function AdminSidebar({ currentView, onNavigate }: AdminSidebarProps) {
  return (
    <aside className="fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-20 lg:w-72 border-r border-border/20 bg-background/60 backdrop-blur-xl overflow-y-auto">
      <nav className="flex flex-col gap-1.5 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full justify-start h-11 px-4 gap-3 text-sm font-medium group relative rounded-xl transition-all",
                isActive && "bg-secondary/90 text-foreground shadow-lg shadow-primary/10 hover:bg-secondary"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 shrink-0 transition-all",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )} />
              <span className="hidden lg:inline truncate">{item.label}</span>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-gradient-to-b from-primary to-accent rounded-r-full shadow-[0_0_12px_hsl(var(--primary)/0.8)]" />
              )}
              
              {/* Mobile Tooltip */}
              <div className="lg:hidden absolute left-full ml-3 px-3 py-1.5 bg-card/95 backdrop-blur-sm border border-border/50 rounded-lg text-xs font-medium whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50 shadow-xl">
                {item.label}
              </div>
            </Button>
          );
        })}
      </nav>
    </aside>
  );
}
