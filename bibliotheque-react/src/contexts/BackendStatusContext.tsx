import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface BackendStatusContextValue {
  isOffline: boolean;
  setOffline: (value: boolean) => void;
}

const BackendStatusContext = createContext<BackendStatusContextValue | null>(null);

export function BackendStatusProvider({ children }: { children: ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);

  const setOffline = useCallback((value: boolean) => {
    setIsOffline(value);
  }, []);

  return (
    <BackendStatusContext.Provider value={{ isOffline, setOffline }}>
      {children}
    </BackendStatusContext.Provider>
  );
}

export function useBackendStatus() {
  const ctx = useContext(BackendStatusContext);
  if (!ctx) throw new Error('useBackendStatus must be used within BackendStatusProvider');
  return ctx;
}
