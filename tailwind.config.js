/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Premium medical-aesthetics palette
        primary: '#173F2A',        // deep clinic green — accents, links, CTAs
        'primary-dark': '#31583C', // secondary green — hover states
        gold: '#C5A15A',           // champagne gold — restrained warm accent
        bronze: '#8A6D3B',         // muted bronze for eyebrow labels
        cream: '#FAF7F0',          // warm cream — app background
        white: '#FFFFFF',
        dark: '#252525',           // near-black — headings & strong text
        coal: '#3D3A33',           // deep warm charcoal
        cocoa: '#4A463C',          // secondary dark text
        muted: '#777777',          // secondary text
        sage: '#EFEAE0',           // soft neutral — section backgrounds
        line: '#E9E3D8',           // hairline borders
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'fluid-display': ['clamp(2.625rem, 4.2vw, 3.625rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        'fluid-display-sm': ['clamp(2rem, 3.2vw, 2.75rem)', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
        'fluid-h2': ['clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        'fluid-h3': ['clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)', { lineHeight: '1.3' }],
      },
    },
  },
  plugins: [],
}
