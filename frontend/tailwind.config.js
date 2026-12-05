/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A5F',
          50: '#EDF3F9',
          100: '#D7E4F2',
          200: '#AEC7E3',
          300: '#7FA4CF',
          400: '#4F7EB5',
          500: '#2F5F95',
          600: '#254A78',
          700: '#1E3A5F',
          800: '#18314F',
          900: '#12263D',
        },
        accent: {
          DEFAULT: '#0F9D8A',
          50: '#ECFAF8',
          100: '#D2F2ED',
          200: '#A6E4DB',
          300: '#6FD1C2',
          400: '#3DBAA8',
          500: '#0F9D8A',
          600: '#0C7F70',
          700: '#0A665A',
          800: '#084F46',
          900: '#063D36',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F1F5F9',
          canvas: '#F8FAFC',
        },
        ink: {
          DEFAULT: '#0F172A',
          muted: '#475569',
          subtle: '#64748B',
        },
        border: {
          DEFAULT: '#E2E8F0',
          strong: '#CBD5E1',
        },
        status: {
          review: '#D97706',
          'review-bg': '#FFFBEB',
          progress: '#2563EB',
          'progress-bg': '#EFF6FF',
          resolved: '#16A34A',
          'resolved-bg': '#F0FDF4',
          rejected: '#DC2626',
          'rejected-bg': '#FEF2F2',
        },
        danger: {
          DEFAULT: '#DC2626',
          soft: '#FEF2F2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 16px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 4px 10px rgba(15, 23, 42, 0.06), 0 12px 24px rgba(15, 23, 42, 0.06)',
        modal: '0 20px 45px rgba(15, 23, 42, 0.18)',
      },
      borderRadius: {
        xl: '0.75rem',
      },
      maxWidth: {
        content: '1200px',
      },
      keyframes: {
        'preloader-progress': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(260%)' },
        },
      },
      animation: {
        'preloader-progress': 'preloader-progress 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
