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
    <header className="sticky top-0 z-50 h-16 border-b border-border/20 bg-background/80 backdrop-blur-2xl shadow-lg">
      <div className="h-full px-6 flex items-center justify-between gap-6">
        {/* Left - Brand */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center shadow-xl shadow-primary/30">
              <div className="w-5 h-5 rounded-lg bg-white/95" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-base font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">PredictPlus</span>
              <span className="text-xs text-muted-foreground/50">•</span>
              <span className="text-sm text-muted-foreground/80 font-medium">Admin</span>
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-2 ml-6">
            <Button
              variant={currentView === 'overview' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('overview')}
              className="h-9 px-4 text-sm gap-2 hover:bg-secondary/80 transition-all"
            >
              <Activity className="w-4 h-4" />
              Overview
              {currentView === 'overview' && (
                <Badge className="h-5 px-2 text-[11px] bg-success/90 hover:bg-success animate-[neon-pulse_2s_ease-in-out_infinite] shadow-[0_0_12px_hsl(var(--success)/0.6)]">
                  Live
                </Badge>
              )}
            </Button>
          </nav>
        </div>

        {/* Center - Search */}
        <div className="hidden lg:flex flex-1 max-w-lg">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input 
              placeholder="Search markets, users, trades..." 
              className="h-10 pl-11 pr-4 text-sm bg-secondary/40 border-border/30 rounded-xl hover:bg-secondary/60 focus:bg-secondary/60 transition-all placeholder:text-muted-foreground/50"
            />
          </div>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-3">
          {/* Create Button */}
          <Button size="sm" className="h-9 px-4 text-sm gap-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline font-medium">Create</span>
          </Button>

          {/* Theme Toggle */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-9 w-9 p-0 hover:bg-secondary/60 rounded-xl transition-all"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="h-9 w-9 p-0 relative hover:bg-secondary/60 rounded-xl transition-all">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full animate-pulse shadow-[0_0_8px_hsl(var(--destructive))]" />
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-full hover:bg-transparent">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center text-sm font-bold shadow-lg shadow-primary/30 ring-2 ring-primary/20 hover:ring-primary/40 transition-all">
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
