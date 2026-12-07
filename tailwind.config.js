/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Design tokens mirror AGENTS.md (the original single-file AnkSetu look): ink-navy neutrals, flat 10px cards, no decorative shadows.
    borderRadius: {
      none: '0', sm: '4px', DEFAULT: '6px', md: '6px', lg: '8px', xl: '8px', '2xl': '10px', '3xl': '10px', full: '9999px',
    },
    boxShadow: {
      none: 'none', sm: 'none', DEFAULT: 'none', md: '0 2px 10px rgba(10,30,70,.10)', lg: '0 2px 10px rgba(10,30,70,.10)', xl: 'none', '2xl': 'none', inner: 'none',
    },
    extend: {
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      colors: {
        slate: {
          50: '#F3F5F9', 100: '#E9EEF7', 200: '#D9E0EC', 300: '#B7C2D6', 400: '#7C8BA8',
          500: '#566480', 600: '#44516C', 700: '#2A3857', 800: '#23314D', 900: '#111C31', 950: '#0A1220',
        },
        accent: { DEFAULT: '#B85A00', soft: '#FFEFD9' },
        gov: {
          navy: '#0B2A5B',
          navy2: '#123A7A',
          blue: '#1C3F94',
          saffron: '#FF9933',
          emerald: '#17724A',
        },
      },
    },
  },
  plugins: [],
};
