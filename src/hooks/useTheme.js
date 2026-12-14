import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, readStorage, writeStorage } from '../lib/storage.js';

const THEME_COLORS = { light: '#f6f1e4', dark: '#0a0b0a' };

/**
 * Light/dark mode. The initial theme is applied by a tiny script in
 * index.html (before React loads) so the page never flashes the wrong colours.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  }, [theme]);

  // Follow the operating system setting until the user picks a theme themselves.
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media?.addEventListener) return;
    const onChange = (event) => {
      if (!readStorage(STORAGE_KEYS.theme)) setTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    writeStorage(STORAGE_KEYS.theme, next);
    setTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
