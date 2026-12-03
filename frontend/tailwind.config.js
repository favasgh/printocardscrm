/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        printo: {
          orange: '#F26622',
          'orange-hover': '#D95314',
          'orange-light': '#FFF0E8',
          lime: '#CBDB3A',
          'lime-dark': '#9EB01E',
          navy: '#1A1A2E',
          'navy-light': '#24243E',
          charcoal: '#2B2B2B',
          bg: '#F7F8FA',
          border: '#E2E8F0',
          sidebar: '#141423'
        }
      },
      fontFamily: {
        heading: ['Titillium Web', 'sans-serif'],
        sans: ['Montserrat', 'Open Sans', 'sans-serif']
      }
    },
  },
  plugins: [],
}
