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
      
      {/* Horizontal Navigation */}
      <AdminSidebar 
        isOpen={true} 
        currentView={currentView} 
        onNavigate={onViewChange} 
      />
      
      {/* Main Content */}
      <main className="p-8 min-h-[calc(100vh-7rem)] max-w-[1800px] mx-auto">
        {children}
      </main>
    </div>
  );
}
