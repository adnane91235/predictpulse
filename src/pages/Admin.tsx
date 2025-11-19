import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'sonner';
import { AdminLayout } from '@/components/admin/AdminLayout';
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
import { AnimatePresence, motion } from 'framer-motion';

export default function Admin() {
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
      case 'overview': return <OverviewPage key="overview" />;
      case 'markets': return <MarketsPage key="markets" />;
      case 'trades': return <TradesPage key="trades" />;
      case 'users': return <UsersPage key="users" />;
      case 'resolutions': return <ResolutionsPage key="resolutions" />;
      case 'analytics': return <AnalyticsPage key="analytics" />;
      case 'risk': return <RiskPage key="risk" />;
      case 'cms': return <CMSPage key="cms" />;
      case 'flags': return <FlagsPage key="flags" />;
      case 'settings': return <SettingsPage key="settings" />;
      case 'audit': return <AuditPage key="audit" />;
      case 'developers': return <DevelopersPage key="developers" />;
      default: return <OverviewPage key="overview" />;
    }
  };

  return (
    <AdminLayout
      currentView={currentView}
      onViewChange={setCurrentView}
      onLogout={handleLogout}
      userName={user?.username}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </AdminLayout>
  );
}
