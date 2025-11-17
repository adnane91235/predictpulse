import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from '@/contexts/AdminAuthContext';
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
  ChevronDown,
  Bell, 
  User,
  LogOut,
  Settings,
  FileText,
  Flag,
  BarChart3,
  Users,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { OverviewPage } from '@/components/admin/pages/OverviewPage';
import { MarketsPage } from '@/components/admin/pages/MarketsPage';
import { TradesPage } from '@/components/admin/pages/TradesPage';
import { UsersPage } from '@/components/admin/pages/UsersPage';
import { ResolutionsPage } from '@/components/admin/pages/ResolutionsPage';
import { AnalyticsPage } from '@/components/admin/pages/AnalyticsPage';
import { RiskPage } from '@/components/admin/pages/RiskPage';
import { CMSPage } from '@/components/admin/pages/CMSPage';
import { FlagsPage } from '@/components/admin/pages/FlagsPage';
import { SettingsPage } from '@/components/admin/pages/SettingsPage';
import { AuditPage } from '@/components/admin/pages/AuditPage';
import { DevelopersPage } from '@/components/admin/pages/DevelopersPage';

function AdminContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('overview');
  const { isAuthenticated, isLoading, logout, user } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin-login');
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/admin-login');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const renderPage = () => {
    switch (currentView) {
      case 'overview': return <OverviewPage />;
      case 'markets': return <MarketsPage />;
      case 'trades': return <TradesPage />;
      case 'users': return <UsersPage />;
      case 'resolutions': return <ResolutionsPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'risk': return <RiskPage />;
      case 'cms': return <CMSPage />;
      case 'flags': return <FlagsPage />;
      case 'settings': return <SettingsPage />;
      case 'audit': return <AuditPage />;
      case 'developers': return <DevelopersPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="sticky top-0 z-50 h-14 border-b border-border/20 bg-card/80 backdrop-blur-xl">
        <div className="h-full px-4 flex items-center justify-between gap-6">
          {/* Left - Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-chart-1 to-chart-2 flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-sm bg-white/90" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold">PredictPlus</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">Admin</span>
            </div>
          </div>

          {/* Center - Navigation */}
          <nav className="flex items-center gap-1.5 flex-1 max-w-2xl">
            {/* Overview Tab */}
            <Button
              variant={currentView === 'overview' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setCurrentView('overview')}
              className="h-8 px-3 gap-1.5 text-xs relative"
            >
              <Activity className="w-3.5 h-3.5" />
              Overview
              {currentView === 'overview' && (
                <Badge className="h-4 px-1.5 text-[10px] bg-emerald-500 hover:bg-emerald-500 animate-[neon-pulse_2s_ease-in-out_infinite] shadow-[0_0_10px_rgb(16,185,129),0_0_20px_rgb(16,185,129)]">
                  Live
                </Badge>
              )}
            </Button>

            {/* Create Market Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-3 gap-1 text-xs">
                  Create
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel className="text-xs">Create New</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentView('markets')} className="text-xs">
                  <BarChart3 className="w-3.5 h-3.5 mr-2" />
                  Market
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentView('users')} className="text-xs">
                  <Users className="w-3.5 h-3.5 mr-2" />
                  User
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentView('cms')} className="text-xs">
                  <FileText className="w-3.5 h-3.5 mr-2" />
                  Banner
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentView('flags')} className="text-xs">
                  <Flag className="w-3.5 h-3.5 mr-2" />
                  Feature Flag
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Quick Actions Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-3 gap-1 text-xs">
                  Create
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel className="text-xs">Quick Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentView('resolutions')} className="text-xs">
                  Resolve Market
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentView('audit')} className="text-xs">
                  View Logs
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentView('risk')} className="text-xs">
                  Risk Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Pilown Button - Featured Action */}
            <Button 
              size="sm" 
              className="h-8 px-3 text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30"
            >
              Pilown
            </Button>
          </nav>

          {/* Right - Icons */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 relative">
                  <Bell className="w-4 h-4" />
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-card" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel className="text-xs">Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-3 text-xs text-muted-foreground text-center">
                  No new notifications
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                  <User className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs">
                  <div className="flex flex-col space-y-1">
                    <p className="text-xs font-medium">Admin User</p>
                    <p className="text-xs text-muted-foreground">{user?.username || 'admin'}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentView('settings')} className="text-xs">
                  <Settings className="w-3.5 h-3.5 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-xs text-destructive">
                  <LogOut className="w-3.5 h-3.5 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Font Size Controls */}
            <div className="flex items-center gap-0.5 px-2 h-8 rounded-md bg-secondary/50">
              <span className="text-xs font-medium">A</span>
              <span className="text-sm font-medium">A</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <AdminSidebar
          isOpen={sidebarOpen}
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            setSidebarOpen(false);
          }}
        />
        <main className="flex-1 ml-14 p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default function Admin() {
  return (
    <AdminAuthProvider>
      <AdminContent />
    </AdminAuthProvider>
  );
}
