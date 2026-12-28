import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { formatIDR } from './wealthCalculations';

interface PrivacyContextValue {
  isPrivacyMode: boolean;
  togglePrivacyMode: () => void;
  displayIDR: (amount: number, compact?: boolean) => string;
  maskText: (text: string) => string;
}

const PrivacyContext = createContext<PrivacyContextValue>({
  isPrivacyMode: false,
  togglePrivacyMode: () => {},
  displayIDR: (amount, compact) => formatIDR(amount, compact),
  maskText: (text) => text,
});

export const PrivacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('portokaya_privacy_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('portokaya_privacy_mode', String(isPrivacyMode));
    } catch {
      // Ignore storage error
    }
  }, [isPrivacyMode]);

  const togglePrivacyMode = useCallback(() => {
    setIsPrivacyMode((prev) => !prev);
  }, []);

  const displayIDR = useCallback(
    (amount: number, compact = false) => {
      if (isPrivacyMode) return compact ? 'Rp •••••' : 'Rp ••••••••';
      return formatIDR(amount, compact);
    },
    [isPrivacyMode]
  );

  const maskText = useCallback(
    (text: string) => {
      if (isPrivacyMode) return '••••••••';
      return text;
    },
    [isPrivacyMode]
  );

  return (
    <PrivacyContext.Provider value={{ isPrivacyMode, togglePrivacyMode, displayIDR, maskText }}>
      {children}
    </PrivacyContext.Provider>
  );
};

export function usePrivacy() {
  return useContext(PrivacyContext);
}
