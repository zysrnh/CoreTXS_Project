/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          navy: '#142143',
          navySoft: '#1E3160',
          gold: '#FFAF00',
          goldDark: '#D99300',
          canvas: '#E4E4E4',
          surface: '#F4F5F7',
          blue: '#1A5D94',
          blueDark: '#144975',
        },
      },
    },
  },
  plugins: [],
}
