import { useEffect, useState, createContext, type ReactNode } from 'react';
import { ThemeProvider as EmotionThemeProvider, Global } from '@emotion/react';

import { darkTheme, lightTheme } from '@/styles/theme';
import { globalStyles } from '@/styles/globalStyles';

interface ThemeContextType {
  isDarkMode: boolean;
  setIsDarkMode: (value: boolean) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  setIsDarkMode: () => null,
});

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';

      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  return (
    <ThemeContext.Provider value={{ isDarkMode, setIsDarkMode }}>
      <EmotionThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
        <Global styles={globalStyles(isDarkMode ? darkTheme : lightTheme)} />
        {children}
      </EmotionThemeProvider>
    </ThemeContext.Provider>
  );
}
