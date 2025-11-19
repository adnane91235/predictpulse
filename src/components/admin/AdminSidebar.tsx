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
import { motion } from 'framer-motion';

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
  { id: 'cms', icon: FileText, label: 'Content' },
  { id: 'flags', icon: Flag, label: 'Features' },
  { id: 'settings', icon: Settings, label: 'Settings' },
  { id: 'audit', icon: FileSearch, label: 'Audit Logs' },
  { id: 'developers', icon: Code, label: 'API & Docs' },
];

export function AdminSidebar({ currentView, onNavigate }: AdminSidebarProps) {
  return (
    <aside className="fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] w-56 border-r border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-y-auto">
      <nav className="flex flex-col gap-1 p-3">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.02, duration: 0.15 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "w-full justify-start h-9 px-3 gap-2.5 text-xs font-medium relative rounded-lg transition-all duration-200",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Button>
            </motion.div>
          );
        })}
      </nav>
    </aside>
  );
}
