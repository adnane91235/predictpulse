import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  Activity,
  Moon,
  Sun
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface AdminHeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userName?: string;
}

export function AdminHeader({ currentView, onViewChange, onLogout, userName }: AdminHeaderProps) {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-border/5 bg-background/60 backdrop-blur-3xl supports-[backdrop-filter]:bg-background/40">
      <div className="h-full px-8 flex items-center justify-between gap-8 max-w-[2000px] mx-auto">
        {/* Left - Brand */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary via-primary/80 to-accent flex items-center justify-center">
              <div className="w-3 h-3 rounded-sm bg-background" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-foreground/90">PredictPlus Admin</span>
          </div>
          
          {/* Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/30 rounded-full p-1">
            <Button
              variant={currentView === 'overview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('overview')}
              className={cn(
                "h-7 px-3 text-xs font-medium rounded-full transition-all",
                currentView === 'overview' 
                  ? "bg-background shadow-sm" 
                  : "hover:bg-background/50"
              )}
            >
              Overview
            </Button>
          </nav>
        </div>

        {/* Center - Search */}
        <div className="hidden lg:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/40" />
            <Input 
              placeholder="Search..." 
              className="h-8 pl-9 pr-3 text-xs bg-muted/20 border-0 rounded-lg hover:bg-muted/30 focus:bg-muted/30 transition-all placeholder:text-muted-foreground/40 focus-visible:ring-1 focus-visible:ring-primary/20"
            />
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2">
          {/* Create Button */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button size="sm" className="h-8 px-3 text-xs font-medium rounded-lg shadow-sm">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              New
            </Button>
          </motion.div>

          {/* Notifications */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 relative rounded-lg">
              <Bell className="w-4 h-4" />
              <motion.span 
                className="absolute top-1 right-1 w-1.5 h-1.5 bg-primary rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            </Button>
          </motion.div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button variant="ghost" size="sm" className="h-8 px-2 rounded-lg hover:bg-muted/50">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[10px] font-bold text-background mr-2">
                    {userName?.[0] || 'A'}
                  </div>
                  <span className="text-xs font-medium hidden md:inline">{userName || 'Admin'}</span>
                </Button>
              </motion.div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{userName || 'Admin'}</p>
                  <p className="text-xs text-muted-foreground">admin@predictplus.io</p>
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
              <DropdownMenuItem onClick={onLogout} className="text-destructive">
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
