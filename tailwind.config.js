const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: c('base'),
        surface: c('surface'),
        raised: c('raised'),
        fg: c('fg'),
        mute: c('mute'),
        accent: c('accent'), // chartreuse: live signal only
        'on-accent': c('on-accent'),
        good: c('good'),
        warn: c('warn'),
        bad: c('bad'),
        line: 'rgb(var(--fg) / 0.12)',
        'line-strong': 'rgb(var(--fg) / 0.28)',
      },
      // Square, instrument-like corners everywhere. Only dots use rounded-full.
      borderRadius: { none: '0', sm: '2px', DEFAULT: '2px', md: '2px', lg: '3px', xl: '3px', '2xl': '4px', '3xl': '4px', full: '9999px' },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        bar: { '0%,100%': { transform: 'scaleY(.18)' }, '50%': { transform: 'scaleY(1)' } },
        rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
        sweep: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(300%)' } },
        ring: { '0%': { transform: 'scale(1)', opacity: 0.5 }, '100%': { transform: 'scale(1.8)', opacity: 0 } },
        caret: { '0%,49%': { opacity: 1 }, '50%,100%': { opacity: 0 } },
      },
      animation: {
        bar: 'bar 1.1s ease-in-out infinite',
        rise: 'rise .7s cubic-bezier(.2,.7,.2,1) both',
        blink: 'blink 1.4s ease-in-out infinite',
        sweep: 'sweep 1.4s ease-in-out infinite',
        ring: 'ring 1.8s ease-out infinite',
        caret: 'caret 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
};