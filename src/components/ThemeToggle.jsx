import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';

const KEY = 'panelist_theme';

export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#080A16' : '#F7F8FC');
}

// Light is the default. The choice is remembered, and index.html applies it before first paint.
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
      className={`grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-mute transition hover:text-fg ${className}`}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}