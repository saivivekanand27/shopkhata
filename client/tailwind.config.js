/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F6F1EC',
        ink: '#21170F',
        terracotta: '#C58159',
        apricot: '#F2A688',
        sand: '#CCBCAA',
        secondary: '#715849',
        surface: '#FFFFFF'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter Tight', 'Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
