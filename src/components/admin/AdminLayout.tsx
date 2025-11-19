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
      {/* Admin Header with Navigation - Fixed */}
      <AdminHeader 
        currentView={currentView} 
        onViewChange={onViewChange}
        onLogout={onLogout}
        userName={userName}
      />
      
      {/* Main Content - Add top padding to account for fixed header */}
      <main className="pt-14">
        <div className="p-8 max-w-[1800px] mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
