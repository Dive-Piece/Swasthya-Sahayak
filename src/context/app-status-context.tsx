
'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type AppStatusContextType = {
  isOffline: boolean;
  toggleOfflineMode: () => void;
};

const AppStatusContext = createContext<AppStatusContextType | undefined>(undefined);

export function AppStatusProvider({ children }: { children: ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);

  const toggleOfflineMode = () => {
    setIsOffline(prev => !prev);
  };

  return (
    <AppStatusContext.Provider value={{ isOffline, toggleOfflineMode }}>
      {children}
    </AppStatusContext.Provider>
  );
}

export function useAppStatus() {
  const context = useContext(AppStatusContext);
  if (context === undefined) {
    throw new Error('useAppStatus must be used within an AppStatusProvider');
  }
  return context;
}
