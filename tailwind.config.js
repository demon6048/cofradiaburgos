/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        body: ['"Montserrat"', 'system-ui', 'sans-serif'],
      },
      colors: {
        imperial: 'var(--color-primary)',
        imperialDark: 'var(--color-primary-dark)',
        dorado: 'var(--color-gold)',
        acento: 'var(--color-accent)',
      },
    },
  },
  plugins: [],
};
