
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        moss: '#6b8f71',
        sage: '#a4bfa6',
        sand: '#f3ead9',
        cream: '#fffaf3',
        bark: '#4a4a39'
      }
    }
  },
  plugins: []
}
