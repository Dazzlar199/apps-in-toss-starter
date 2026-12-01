/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tc: {
          primary: '#4A3AFF',
          'primary-dark': '#3828E0',
          'primary-light': '#EEEDFF',
          secondary: '#FFB347',
          'secondary-light': '#FFF4E6',
          accent: '#FF6B9D',
        },
        toss: {
          grey50: '#F9FAFB',
          grey100: '#F2F4F6',
          grey200: '#E5E8EB',
          grey300: '#D1D6DB',
          grey400: '#B0B8C1',
          grey500: '#8B95A1',
          grey600: '#6B7684',
          grey700: '#4E5968',
          grey800: '#333D4B',
          grey900: '#191F28',
        },
      },
      fontFamily: {
        sans: ['Pretendard Variable', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
