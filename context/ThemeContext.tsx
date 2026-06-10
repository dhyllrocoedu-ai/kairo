import { colors as darkColors, lightColors } from '@/constants/theme';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

type Theme = 'dark' | 'light';

type ColorPalette = {
  readonly background: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly border: string;
  readonly primary: string;
  readonly primaryMuted: string;
  readonly accent: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly success: string;
  readonly warning: string;
  readonly overlay: string;
};

type ThemeContextValue = {
  theme: Theme;
  colors: ColorPalette;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();

  const [theme, setTheme] = useState<Theme>(systemScheme === 'light' ? 'light' : 'dark');

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const colors = theme === 'dark' ? darkColors : lightColors;

  const value = useMemo(() => ({ theme, colors, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
