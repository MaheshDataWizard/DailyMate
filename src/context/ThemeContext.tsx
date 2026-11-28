import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { ThemePreference } from '@/types';
import { storage } from '@/services/storage';

export type AppThemeColors = {
  readonly primary: string;
  readonly primaryLight: string;
  readonly primaryDark: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly background: string;
  readonly card: string;
  readonly cardBorder: string;
  readonly backgroundElement: string;
  readonly backgroundSelected: string;
  readonly accent: string;
  readonly danger: string;
  readonly success: string;
  readonly warning: string;
};

interface ThemeContextType {
  themeMode: ThemePreference;
  activeScheme: 'light' | 'dark';
  setThemeMode: (mode: ThemePreference) => Promise<void>;
  colors: AppThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
  themeMode: 'system',
  activeScheme: 'light',
  setThemeMode: async () => {},
  colors: Colors.light,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const deviceScheme = useDeviceColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemePreference>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function loadTheme() {
      try {
        const settings = await storage.getSettings();
        if (settings && settings.theme) {
          setThemeModeState(settings.theme);
        }
      } catch (e) {
        console.error('Failed to load theme preference:', e);
      }
    }
    loadTheme();
  }, []);

  const setThemeMode = async (mode: ThemePreference) => {
    setThemeModeState(mode);
    try {
      const currentSettings = (await storage.getSettings()) || {
        theme: 'system',
        notificationsEnabled: true,
        defaultPriority: 'medium',
      };
      await storage.saveSettings({ ...currentSettings, theme: mode });
    } catch (e) {
      console.error('Failed to save theme preference:', e);
    }
  };

  const resolvedScheme: 'light' | 'dark' =
    themeMode === 'system' ? (deviceScheme === 'dark' ? 'dark' : 'light') : themeMode;

  // On server and during initial hydration, use 'light' to ensure 100% hydration matching
  const activeScheme: 'light' | 'dark' = mounted ? resolvedScheme : 'light';

  const colors: AppThemeColors = Colors[activeScheme];

  return (
    <ThemeContext.Provider value={{ themeMode, activeScheme, setThemeMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => useContext(ThemeContext);

export function useTheme(): AppThemeColors {
  const { colors } = useContext(ThemeContext);
  return colors;
}
