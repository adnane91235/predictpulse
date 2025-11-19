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
    <div className="min-h-screen bg-background">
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
      
      {/* Main Content with overflow hidden to prevent layout shift */}
      <main className="ml-56 mt-14 p-8 min-h-[calc(100vh-3.5rem)] max-w-[1800px] overflow-hidden">
        {children}
      </main>
    </div>
  );
}
