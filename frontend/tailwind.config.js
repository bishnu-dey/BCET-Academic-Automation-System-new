/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bcet: {
          // New Premium Academic Palette
          forest: '#123D32',
          forestDark: '#0C2B23',
          forestLight: '#1B5445',
          emerald: '#18745B',
          emeraldDark: '#125B47',
          emeraldSoft: '#E8F3EF',
          gold: '#D6AE62',
          goldDark: '#BC9346',
          goldLight: '#F6EEDF',
          ivory: '#F7F6F0',
          ivoryDark: '#EFECE2',
          surface: '#FFFFFF',
          charcoal: '#202923',
          muted: '#737B75',
          border: '#E2E0D6',
          // Safe semantic aliases so no legacy reference breaks
          bg: '#F7F6F0',
          text: '#202923',
          card: '#FFFFFF',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        display: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'editorial': '0 1px 2px rgba(18, 61, 50, 0.04), 0 8px 24px -8px rgba(18, 61, 50, 0.08)',
        'editorial-lg': '0 2px 6px rgba(18, 61, 50, 0.05), 0 20px 44px -16px rgba(18, 61, 50, 0.14)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fadeIn 0.35s ease-out forwards',
        'scale-in': 'scaleIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-down': 'slideDown 0.2s ease-out forwards',
        'shimmer': 'shimmer 1.8s infinite linear',
      },
    },
  },
  plugins: [],
}
