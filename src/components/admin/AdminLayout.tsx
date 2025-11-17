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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95">
      {/* Admin Header */}
      <AdminHeader 
        currentView={currentView} 
        onViewChange={onViewChange}
        onLogout={onLogout}
        userName={userName}
      />
      
      {/* Sidebar */}
      <AdminSidebar 
        isOpen={true} 
        currentView={currentView} 
        onNavigate={onViewChange} 
      />
      
      {/* Main Content */}
      <main className="ml-16 lg:ml-64 mt-14 p-6 lg:p-8 min-h-[calc(100vh-3.5rem)]">
        {children}
      </main>
    </div>
  );
}
