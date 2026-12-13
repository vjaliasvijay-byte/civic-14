/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        cream: 'rgb(var(--cl-bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--cl-surface-rgb) / <alpha-value>)',
        ink: 'rgb(var(--cl-ink-rgb) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--cl-accent-rgb) / <alpha-value>)',
          dark: 'rgb(var(--cl-accent-dark-rgb) / <alpha-value>)',
          light: 'rgb(var(--cl-accent-light-rgb) / <alpha-value>)',
          wash: 'rgb(var(--cl-accent-wash-rgb) / <alpha-value>)',
        },
        success: {
          DEFAULT: 'rgb(var(--cl-success-rgb) / <alpha-value>)',
          wash: 'rgb(var(--cl-success-wash-rgb) / <alpha-value>)',
        },
        warn: {
          DEFAULT: 'rgb(var(--cl-warn-rgb) / <alpha-value>)',
          wash: 'rgb(var(--cl-warn-wash-rgb) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--cl-danger-rgb) / <alpha-value>)',
          wash: 'rgb(var(--cl-danger-wash-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          'Inter',
          '"Noto Sans Devanagari"',
          '"Noto Sans Tamil"',
          '"Noto Sans Kannada"',
          '"Noto Sans Telugu"',
          '"Nirmala UI"',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        display: [
          '"Plus Jakarta Sans"',
          'Inter',
          '"Noto Sans Devanagari"',
          '"Noto Sans Tamil"',
          '"Noto Sans Kannada"',
          '"Noto Sans Telugu"',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: 'var(--cl-radius-card)',
        pill: 'var(--cl-radius-pill)',
      },
      boxShadow: {
        soft: 'var(--cl-shadow-soft)',
        lift: 'var(--cl-shadow-lift)',
        glow: 'var(--cl-shadow-glow)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.52' },
          '100%': { transform: 'scale(1.62)', opacity: '0' },
        },
        'orb-breathe': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.45' },
          '50%': { transform: 'scale(1.1)', opacity: '0.8' },
        },
        'speak-ripple': {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(1.48)', opacity: '0' },
        },
        'spin-arc': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.32)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.7s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'orb-breathe': 'orb-breathe 3.4s ease-in-out infinite',
        'speak-ripple': 'speak-ripple 1.4s ease-out infinite',
        'spin-arc': 'spin-arc 1s linear infinite',
        wave: 'wave 0.85s ease-in-out infinite',
        'fade-up': 'fade-up 220ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
