/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        warm: {
          bg: '#FBF9F5',
          surface: '#FFFFFF',
          card: '#F5F2EB',
          border: '#E8E3D9',
          muted: '#78716C',
          'dark-bg': '#1C1917',
          'dark-surface': '#292524',
          'dark-card': '#292524',
          'dark-border': '#44403C',
          'dark-muted': '#A8A29E',
        },
        stone: {
          950: '#1C1917',
          900: '#292524',
          800: '#44403C',
          700: '#57534E',
        },
        assam: {
          gold: '#D97706',
          'gold-light': '#F59E0B',
          'gold-soft': '#FEF3C7',
          tea: '#15803D',
          'tea-light': '#22C55E',
          'tea-soft': '#DCFCE7',
          river: '#0369A1',
          'river-soft': '#E0F2FE',
          terracotta: '#B45309',
        }
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'sans-serif'],
      },
      boxShadow: {
        'warm': '0 4px 20px -2px rgba(41, 37, 36, 0.06), 0 2px 6px -1px rgba(41, 37, 36, 0.04)',
        'warm-hover': '0 10px 25px -3px rgba(217, 119, 6, 0.12), 0 4px 10px -2px rgba(41, 37, 36, 0.05)',
        'glow-gold': '0 0 25px rgba(245, 158, 11, 0.45)',
      },
    },
  },
  plugins: [],
}
