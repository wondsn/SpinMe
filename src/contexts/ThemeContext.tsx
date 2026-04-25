import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme } from '../types';
import { THEMES, getTheme } from '../constants/colors';
import { loadCurrentTheme, saveCurrentTheme } from '../utils/storage';

interface ThemeContextType {
  currentTheme: Theme;
  currentThemeId: string;
  setTheme: (themeId: string) => Promise<void>;
  availableThemes: Record<string, Theme>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [currentThemeId, setCurrentThemeId] = useState<string>('default');
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES.default);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedThemeId = await loadCurrentTheme();
      const theme = getTheme(savedThemeId);
      setCurrentThemeId(savedThemeId);
      setCurrentTheme(theme);
    } catch (error) {
      console.error('테마 로드 실패:', error);
      setCurrentThemeId('default');
      setCurrentTheme(THEMES.default);
    }
  };

  const setTheme = async (themeId: string) => {
    try {
      const theme = getTheme(themeId);
      setCurrentThemeId(themeId);
      setCurrentTheme(theme);
      await saveCurrentTheme(themeId);
    } catch (error) {
      console.error('테마 변경 실패:', error);
    }
  };

  const value: ThemeContextType = {
    currentTheme,
    currentThemeId,
    setTheme,
    availableThemes: THEMES,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}; 