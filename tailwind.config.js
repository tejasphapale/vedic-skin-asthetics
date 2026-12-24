/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1E4D3B',
        gold: '#B89450',
        bronze: '#8A6535',
        cream: '#FAF6EE',
        white: '#FFFFFF',
        dark: '#35291F',
        coal: '#574B3F',
        cocoa: '#40352A',
        muted: '#746858',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Jost', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
