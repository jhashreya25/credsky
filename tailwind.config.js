/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07040d',
        panel: '#120d1d',
        panelSoft: '#181226',
        gold: {
          200: '#fde9a8',
          300: '#f9d76a',
          400: '#f5c542',
          500: '#e0a91f',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(245,197,66,0.35), 0 18px 50px -18px rgba(245,197,66,0.35)',
        violet: '0 24px 60px -24px rgba(124,58,237,0.65)',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        floaty: 'floaty 5s ease-in-out infinite',
        fadeUp: 'fadeUp 0.45s ease-out both',
      },
    },
  },
  plugins: [],
}
