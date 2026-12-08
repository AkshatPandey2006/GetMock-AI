const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: c('base'),
        surface: c('surface'),
        raised: c('raised'),
        fg: c('fg'),
        mute: c('mute'),
        accent: c('accent'),
        'on-accent': c('on-accent'),
        warn: c('warn'),
        bad: c('bad'),
        line: 'rgb(var(--fg) / 0.09)',
        'line-strong': 'rgb(var(--fg) / 0.18)',
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        bar: { '0%,100%': { transform: 'scaleY(.18)' }, '50%': { transform: 'scaleY(1)' } },
        rise: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.25 } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        sweep: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(300%)' } },
      },
      animation: {
        bar: 'bar 1.1s ease-in-out infinite',
        rise: 'rise .8s cubic-bezier(.2,.7,.2,1) both',
        blink: 'blink 1.4s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        sweep: 'sweep 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}