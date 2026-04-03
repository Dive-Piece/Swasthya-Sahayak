'use client';

import { AppSidebar, MobileBottomNav } from './sidebar';
import { Header } from './header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { WifiOff } from 'lucide-react';
import { useAppStatus } from '@/context/app-status-context';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isOffline } = useAppStatus();
  
  return (
    <div className="flex min-h-screen w-full bg-slate-50/50">
      {/* Desktop fixed sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-100">
        <AppSidebar />
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
        <Header />
        
        {isOffline && (
          <Alert variant="destructive" className="m-4">
            <WifiOff className="h-4 w-4" />
            <AlertTitle>You are offline</AlertTitle>
            <AlertDescription>
              Some features may be unavailable. Your data will sync when you reconnect.
            </AlertDescription>
          </Alert>
        )}
        
        {/* pb-24 ensures content isn't hidden behind the sticky mobile bottom nav */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile-only sticky bottom navigation */}
      <MobileBottomNav />
    </div>
  );
}
