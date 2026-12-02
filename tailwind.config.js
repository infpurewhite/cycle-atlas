/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: [
          '"Iowan Old Style"',
          '"Palatino Linotype"',
          'Palatino',
          'Georgia',
          'Cambria',
          '"Times New Roman"',
          'serif',
        ],
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        alabaster: '#FAF6F1',
        cream: '#FFFDF9',
        linen: '#F3ECE4',
        espresso: '#2D2322',
        cocoa: '#685957',
        taupe: '#9B8A87',
        estrogen: '#D95F69',
        progesterone: '#8C5383',
        fsh: '#5B8A72',
        lh: '#D48A2A',
        bbt: '#C97A4A',
      },
      boxShadow: {
        soft: '0 8px 30px -8px rgba(45, 35, 34, 0.08)',
        card: '0 2px 12px -2px rgba(45, 35, 34, 0.05)',
      },
    },
  },
  plugins: [],
};
