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
  { id: 'new', icon: Plus, label: 'New', isAction: true },
];

export function AdminHeader({ currentView, onViewChange, onLogout, userName }: AdminHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-[100] border-b border-border/30 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 shadow-lg shadow-primary/5">
      {/* Gradient accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
      
      <div className="h-16 px-8 flex items-center justify-between gap-8 max-w-[2000px] mx-auto">
        {/* Left - Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-accent to-neon-purple flex items-center justify-center shadow-xl shadow-primary/30 animate-glow-pulse">
            <div className="w-5 h-5 rounded-lg bg-background/95 backdrop-blur" />
            <div className="absolute inset-0 rounded-xl bg-primary/30 blur-xl -z-10 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-none tracking-tight bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-rainbow-shift">
              PredictPlus
            </span>
            <span className="text-xs text-muted-foreground font-semibold leading-none mt-1 tracking-wide">ADMIN PANEL</span>
          </div>
        </div>

        {/* Center - Navigation */}
        <nav className="flex flex-row items-center gap-1.5 overflow-x-auto hide-scrollbar">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            const isActionButton = item.isAction;
            
            return (
              <Button
                key={item.id}
                variant={isActionButton ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "h-9 px-4 gap-2 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 relative overflow-hidden",
                  isActionButton 
                    ? "shadow-lg shadow-primary/30 hover:shadow-primary/50 bg-gradient-to-r from-primary to-accent hover:from-accent hover:to-primary" 
                    : isActive 
                      ? "bg-gradient-to-r from-primary/15 to-accent/10 text-primary border border-primary/30 hover:border-primary/50 shadow-glow-subtle" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/10 border border-transparent hover:border-border/50"
                )}
              >
                {isActive && !isActionButton && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
              </Button>
            );
          })}
          
          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-9 gap-2.5 pl-2 pr-3 rounded-xl hover:bg-accent/10 border border-transparent hover:border-border/50 shrink-0 transition-all duration-300"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center text-xs font-bold text-primary-foreground shadow-sm ring-2 ring-background">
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
        </div>
      </div>
    </header>
  );
}
