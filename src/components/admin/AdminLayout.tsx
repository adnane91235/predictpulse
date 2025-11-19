import { ReactNode } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

interface AdminLayoutProps {
  children: ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userName?: string;
}

export function AdminLayout({ children, currentView, onViewChange, onLogout, userName }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Ambient background effects */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 -left-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Admin Header with Navigation - Fixed */}
      <AdminHeader 
        currentView={currentView} 
        onViewChange={onViewChange}
        onLogout={onLogout}
        userName={userName}
      />
      
      {/* Main Content - Add top padding to account for fixed header */}
      <main className="pt-20 pb-8">
        <div className="px-8 max-w-[1900px] mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
