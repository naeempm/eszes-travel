/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        slate: {
          50: '#F7F4EE',
          100: '#EFEBE2',
          200: '#E2DDD2',
          300: '#CFC8BA',
          400: '#9E9689',
          500: '#6E675D',
          600: '#524C44',
          700: '#38342E',
          800: '#1C1C1C',
          900: '#0A0A0A',
          950: '#000000',
        },
        brand: {
          50: '#FBEAE6',
          100: '#F8D7CF',
          200: '#F2B5A7',
          300: '#EA8D79',
          400: '#DF6C53',
          500: '#D95B3F',
          600: '#C84B31',
          700: '#B03E26',
          800: '#8F321E',
          900: '#0A0A0A',
          950: '#000000',
        },
        sky: {
          50: '#FBEAE6',
          100: '#F8D7CF',
          200: '#F2B5A7',
          300: '#D95B3F',
          400: '#C84B31',
          500: '#C84B31',
          600: '#C84B31',
          700: '#B03E26',
          800: '#8F321E',
          900: '#5C1F12',
          950: '#2E0E07',
        },
        blue: {
          50: '#FBEAE6',
          100: '#F8D7CF',
          200: '#F2B5A7',
          300: '#D95B3F',
          400: '#C84B31',
          500: '#C84B31',
          600: '#C84B31',
          700: '#B03E26',
          800: '#8F321E',
          900: '#5C1F12',
          950: '#2E0E07',
        },
        gold: {
          400: '#e5b869',
          500: '#d49b38',
          600: '#b87f20',
        }
      },
      keyframes: {
        cloudDriftSlow: {
          '0%': { transform: 'translate3d(-5%, 0, 0) scale(1.05)' },
          '50%': { transform: 'translate3d(5%, -2%, 0) scale(1.1)' },
          '100%': { transform: 'translate3d(-5%, 0, 0) scale(1.05)' },
        },
        cloudDriftFast: {
          '0%': { transform: 'translate3d(6%, 1%, 0) scale(1.08)' },
          '50%': { transform: 'translate3d(-6%, -1%, 0) scale(1.02)' },
          '100%': { transform: 'translate3d(6%, 1%, 0) scale(1.08)' },
        },
        cloudPartLeft: {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)', opacity: '0.95' },
          '100%': { transform: 'translate3d(-35%, -10%, 0) scale(1.25)', opacity: '0' },
        },
        cloudPartRight: {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)', opacity: '0.95' },
          '100%': { transform: 'translate3d(35%, -10%, 0) scale(1.25)', opacity: '0' },
        },
        kenBurns: {
          '0%': { transform: 'scale(1) translate3d(0, 0, 0)' },
          '50%': { transform: 'scale(1.09) translate3d(-1.5%, -1%, 0)' },
          '100%': { transform: 'scale(1) translate3d(0, 0, 0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      },
      animation: {
        'cloud-slow': 'cloudDriftSlow 28s ease-in-out infinite',
        'cloud-fast': 'cloudDriftFast 19s ease-in-out infinite',
        'ken-burns': 'kenBurns 24s ease-in-out infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
