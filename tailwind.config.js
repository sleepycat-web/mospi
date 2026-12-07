/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        mono: ['"Noto Sans Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      colors: {
        gov: {
          navy: '#0B2A5B',
          blue: '#1C3F94',
          saffron: '#FF9933',
          emerald: '#17724A',
        },
      },
    },
  },
  plugins: [],
};
