'use client';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'srp_theme';

export const getStoredTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) {
    console.warn('Failed to read theme from localStorage:', e);
  }
  return 'dark';
};

export const applyTheme = (theme: ThemeMode) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#f8fafc' : '#0f172a');
    }
  } catch (e) {
    console.warn('Failed to save theme to localStorage:', e);
  }
};
