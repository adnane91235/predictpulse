import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from '@/contexts/AdminAuthContext';
import { AdminHeader } from '@/components/admin/AdminHeader';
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
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const { isAuthenticated, isLoading } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin-login');
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <AdminHeader
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      />
      <div className="flex">
        <AdminSidebar
          isOpen={sidebarOpen}
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            setSidebarOpen(false);
          }}
        />
        <main className="flex-1 ml-16">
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
