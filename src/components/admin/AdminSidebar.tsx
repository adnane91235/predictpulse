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
    <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-20 lg:w-72 border-r border-border/10 bg-gradient-to-b from-background/95 via-background/90 to-background/95 backdrop-blur-2xl shadow-xl overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
      <nav className="flex flex-col gap-2 p-5 lg:p-6">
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
                "w-full justify-start h-12 px-4 gap-3.5 text-sm font-medium group relative rounded-xl transition-all duration-300 ease-out",
                isActive 
                  ? "bg-gradient-to-r from-primary/15 to-accent/10 text-foreground shadow-lg shadow-primary/20 hover:shadow-primary/30 border border-primary/20" 
                  : "hover:bg-secondary/40 hover:translate-x-1"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 shrink-0 transition-all duration-300",
                isActive ? "text-primary scale-110" : "text-muted-foreground group-hover:text-foreground group-hover:scale-105"
              )} />
              <span className="hidden lg:inline truncate transition-all">{item.label}</span>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-gradient-to-b from-primary via-accent to-primary rounded-r-full shadow-[0_0_16px_hsl(var(--primary)/0.8)] animate-pulse" />
              )}
              
              {/* Mobile Tooltip */}
              <div className="lg:hidden absolute left-full ml-4 px-3.5 py-2 bg-card/98 backdrop-blur-xl border border-border/30 rounded-xl text-xs font-semibold whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none z-50 shadow-2xl shadow-primary/10">
                {item.label}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-card/98 border-l border-t border-border/30 rotate-45" />
              </div>
            </Button>
          );
        })}
      </nav>
    </aside>
  );
}
