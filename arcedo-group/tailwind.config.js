/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: 'rgb(var(--c-navy) / <alpha-value>)', 2: 'rgb(var(--c-navy-2) / <alpha-value>)', 3: 'rgb(var(--c-navy-3) / <alpha-value>)' },
        blue: { DEFAULT: 'rgb(var(--c-blue) / <alpha-value>)', deep: 'rgb(var(--c-blue-deep) / <alpha-value>)', mid: 'rgb(var(--c-blue-mid) / <alpha-value>)', soft: 'rgb(var(--c-blue-soft) / <alpha-value>)', mist: 'rgb(var(--c-blue-mist) / <alpha-value>)' },
        sun: { DEFAULT: 'rgb(var(--c-sun) / <alpha-value>)', deep: 'rgb(var(--c-sun-deep) / <alpha-value>)' },
        paper: { DEFAULT: 'rgb(var(--c-paper) / <alpha-value>)', 2: 'rgb(var(--c-paper-2) / <alpha-value>)' },
        ink: { DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)', soft: 'rgb(var(--c-ink-soft) / <alpha-value>)' },
        line: 'var(--line)',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        mono: ['Poppins', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1480px' },
      transitionTimingFunction: { out: 'cubic-bezier(.16,1,.3,1)', io: 'cubic-bezier(.65,0,.35,1)' },
    },
  },
  plugins: [],
};
