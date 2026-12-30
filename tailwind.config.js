/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Premium medical-aesthetics palette
        primary: '#71816B',        // muted green — accents, links, CTAs
        'primary-dark': '#5C6B56', // deeper sage for hover states
        gold: '#A89F8C',           // soft stone — restrained warm accent
        bronze: '#7D7663',         // muted taupe
        cream: '#F8F7F3',          // warm ivory — app background
        white: '#FFFFFF',
        dark: '#242722',           // charcoal — headings & strong text
        coal: '#3A3D34',           // deep sage-charcoal
        cocoa: '#4C5044',          // secondary dark text
        muted: '#777970',          // secondary text
        sage: '#E8E9DF',           // soft sage — section backgrounds
        line: '#E4E4DA',           // hairline borders
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'fluid-display': ['clamp(2.25rem, 1.1rem + 4.2vw, 4.25rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'fluid-h2': ['clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        'fluid-h3': ['clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)', { lineHeight: '1.3' }],
      },
    },
  },
  plugins: [],
}
