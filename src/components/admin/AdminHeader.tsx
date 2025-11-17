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

interface AdminHeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userName?: string;
}

export function AdminHeader({ currentView, onViewChange, onLogout, userName }: AdminHeaderProps) {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-border/40 bg-card/60 backdrop-blur-xl">
      <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Left - Brand */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <div className="w-4 h-4 rounded-md bg-white/95" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight">PredictPlus</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground font-medium">Admin</span>
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            <Button
              variant={currentView === 'overview' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('overview')}
              className="h-8 px-3 text-xs gap-1.5"
            >
              <Activity className="w-3.5 h-3.5" />
              Overview
              {currentView === 'overview' && (
                <Badge className="h-4 px-1.5 text-[10px] bg-success hover:bg-success animate-[neon-pulse_2s_ease-in-out_infinite] shadow-[0_0_10px_hsl(var(--success)/0.5)]">
                  Live
                </Badge>
              )}
            </Button>
          </nav>
        </div>

        {/* Center - Search */}
        <div className="hidden lg:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search markets, users, trades..." 
              className="h-8 pl-9 pr-4 text-xs bg-muted/50 border-border/40"
            />
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2">
          {/* Create Button */}
          <Button size="sm" className="h-8 px-3 text-xs gap-1.5 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Create</span>
          </Button>

          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-semibold">
                  {userName?.[0] || 'A'}
                </div>
              </Button>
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
