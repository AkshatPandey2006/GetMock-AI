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
        accent: c('accent'),   // cobalt: brand, actions
        accent2: c('accent2'), // highlighter yellow: marks what the interviewer picked up on
        'on-accent': c('on-accent'),
        good: c('good'),
        warn: c('warn'),
        bad: c('bad'),
        line: 'rgb(var(--fg) / 0.09)',
        'line-strong': 'rgb(var(--fg) / 0.18)',
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(var(--shadow) / 0.06)',
        float: '0 2px 6px rgb(var(--shadow) / 0.06), 0 40px 80px -30px rgb(var(--shadow) / 0.35)',
      },
      keyframes: {
        bar: { '0%,100%': { transform: 'scaleY(.18)' }, '50%': { transform: 'scaleY(1)' } },
        rise: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
        sweep: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(300%)' } },
        ring: { '0%': { transform: 'scale(1)', opacity: 0.5 }, '100%': { transform: 'scale(1.9)', opacity: 0 } },
      },
      animation: {
        bar: 'bar 1.1s ease-in-out infinite',
        rise: 'rise .8s cubic-bezier(.2,.7,.2,1) both',
        blink: 'blink 1.4s ease-in-out infinite',
        sweep: 'sweep 1.4s ease-in-out infinite',
        ring: 'ring 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};