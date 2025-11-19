import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Bell, 
  User,
  LogOut,
  Settings,
  Plus,
  Search,
  LayoutDashboard,
  TrendingUp,
  Activity,
  Users,
  Gavel,
  BarChart3,
  Shield,
  FileText,
  Flag,
  FileSearch,
  Code
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface AdminHeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userName?: string;
}

const menuItems = [
  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
  { id: 'markets', icon: TrendingUp, label: 'Markets' },
  { id: 'trades', icon: Activity, label: 'Trades' },
  { id: 'users', icon: Users, label: 'Users' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  { id: 'risk', icon: Shield, label: 'Risk' },
  { id: 'cms', icon: FileText, label: 'Content' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export function AdminHeader({ currentView, onViewChange, onLogout, userName }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-14 px-6 flex items-center justify-between gap-6 max-w-[2000px] mx-auto">
        {/* Left - Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm">
            <div className="w-3.5 h-3.5 rounded-sm bg-background" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none tracking-tight">PredictPlus</span>
            <span className="text-[10px] text-muted-foreground font-medium leading-none mt-0.5">Admin</span>
          </div>
        </div>

        {/* Center - Navigation */}
        <nav className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02, duration: 0.15 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewChange(item.id)}
                  className={cn(
                    "h-8 px-3 gap-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap",
                    isActive 
                      ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                </Button>
              </motion.div>
            );
          })}
        </nav>

        {/* Right - Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Search */}
          <div className="hidden lg:block">
            <div className="relative w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/50" />
              <Input 
                placeholder="Search..." 
                className="h-8 pl-8 pr-3 text-xs bg-muted/30 border-0 rounded-lg placeholder:text-muted-foreground/50 focus-visible:ring-1 focus-visible:ring-border"
              />
            </div>
          </div>

          {/* Create Button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              size="sm" 
              className="h-8 px-3 text-xs font-medium rounded-lg shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              <span className="hidden sm:inline">New</span>
            </Button>
          </motion.div>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 relative rounded-lg hover:bg-muted/50"
                >
                  <Bell className="w-4 h-4" />
                  <motion.span 
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                </Button>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="p-4 text-center text-sm text-muted-foreground">
                No new notifications
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 gap-2 pl-1.5 pr-2.5 rounded-lg hover:bg-muted/50"
                >
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                    {userName?.[0]?.toUpperCase() || 'A'}
                  </div>
                  <span className="text-xs font-medium hidden md:inline">{userName || 'Admin'}</span>
                </Button>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userName || 'Admin'}</p>
                  <p className="text-xs leading-none text-muted-foreground">admin@predictplus.io</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onViewChange('settings')}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
