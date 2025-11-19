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
    <div className="min-h-screen bg-gradient-to-br from-background via-background/98 to-background/95">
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
      <main className="ml-20 lg:ml-72 mt-16 p-8 lg:p-10 min-h-[calc(100vh-4rem)]">
        {children}
      </main>
    </div>
  );
}
