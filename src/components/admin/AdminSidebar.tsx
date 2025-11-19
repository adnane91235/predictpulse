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
  { id: 'risk', icon: Shield, label: 'Risk' },
  { id: 'cms', icon: FileText, label: 'Content' },
  { id: 'flags', icon: Flag, label: 'Features' },
  { id: 'settings', icon: Settings, label: 'Settings' },
  { id: 'audit', icon: FileSearch, label: 'Audit' },
  { id: 'developers', icon: Code, label: 'API' },
];

export function AdminSidebar({ currentView, onNavigate }: AdminSidebarProps) {
  return (
    <nav className="sticky top-14 z-40 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-x-auto">
      <div className="flex items-center gap-1 px-6 py-2 max-w-[2000px] mx-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02, duration: 0.15 }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "h-8 px-3 gap-2 text-xs font-medium relative rounded-lg transition-all duration-200 whitespace-nowrap",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </Button>
            </motion.div>
          );
        })}
      </div>
    </nav>
  );
}
