import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface DecisionContextType {
  currentPickId: string | null;
  setCurrentPick: (id: string) => void;
  clearPick: () => void;
  isPicked: (id: string) => boolean;
}

const DecisionContext = createContext<DecisionContextType | null>(null);

export function DecisionProvider({ children }: { children: ReactNode }) {
  const [currentPickId, setCurrentPickId] = useState<string | null>(null);

  const setCurrentPick = useCallback((id: string) => {
    setCurrentPickId(id);
  }, []);

  const clearPick = useCallback(() => {
    setCurrentPickId(null);
  }, []);

  const isPicked = useCallback((id: string) => currentPickId === id, [currentPickId]);

  return (
    <DecisionContext.Provider value={{ currentPickId, setCurrentPick, clearPick, isPicked }}>
      {children}
    </DecisionContext.Provider>
  );
}

export function useDecision() {
  const ctx = useContext(DecisionContext);
  if (!ctx) throw new Error('useDecision must be used within DecisionProvider');
  return ctx;
}
