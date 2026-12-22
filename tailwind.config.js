/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#08090b',
          900: '#0d0f12',
          850: '#121418',
          800: '#171a1f',
          700: '#21252c',
          600: '#2c313a',
          500: '#3a404b',
        },
        gain: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        loss: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
        info: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
