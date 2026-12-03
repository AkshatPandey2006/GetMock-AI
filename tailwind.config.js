export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bone: '#EDEFEA', paper: '#F8F9F6', ink: '#0C1F1A', mute: '#5F6F68',
        line: 'rgba(12,31,26,0.12)', forest: '#0F5C46', deep: '#08140F', mint: '#9FE3C0',
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        bar: { '0%,100%': { transform: 'scaleY(.18)' }, '50%': { transform: 'scaleY(1)' } },
        rise: { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { bar: 'bar 1.1s ease-in-out infinite', rise: 'rise .9s cubic-bezier(.2,.7,.2,1) both' },
    },
  },
  plugins: [],
}