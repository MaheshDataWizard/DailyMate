import { useThemeContext } from '@/context/ThemeContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from 'react-native';

export function useTheme() {
  try {
    const context = useThemeContext();
    if (context && context.colors) {
      return context.colors;
    }
  } catch {
    // Fallback if rendered outside ThemeProvider
  }
  const scheme = useColorScheme();
  return Colors[scheme === 'dark' ? 'dark' : 'light'];
}
