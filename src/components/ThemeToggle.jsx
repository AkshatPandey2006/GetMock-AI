import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';

const KEY = 'panelist_theme';

export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B0D0E' : '#EEF1F0');
}

// Dark is the default. The choice is remembered, and index.html applies it before first paint.
export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
    try { localStorage.setItem(KEY, next); } catch { /* storage blocked: the theme still changes for this visit */ }
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded border border-line-strong text-mute transition hover:border-fg hover:text-fg ${className}`}
    >
      {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}