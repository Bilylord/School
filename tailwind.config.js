/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary)',
          50: 'rgba(var(--color-primary-rgb), 0.05)',
          100: 'rgba(var(--color-primary-rgb), 0.1)',
          200: 'rgba(var(--color-primary-rgb), 0.2)',
          300: 'rgba(var(--color-primary-rgb), 0.3)',
          400: 'rgba(var(--color-primary-rgb), 0.4)',
          500: 'var(--color-primary)',
          600: 'rgba(var(--color-primary-rgb), 0.8)',
          700: 'rgba(var(--color-primary-rgb), 0.7)',
          800: 'rgba(var(--color-primary-rgb), 0.6)',
          900: 'rgba(var(--color-primary-rgb), 0.5)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          50: 'rgba(var(--color-secondary-rgb), 0.05)',
          100: 'rgba(var(--color-secondary-rgb), 0.1)',
          200: 'rgba(var(--color-secondary-rgb), 0.2)',
          300: 'rgba(var(--color-secondary-rgb), 0.3)',
          400: 'rgba(var(--color-secondary-rgb), 0.4)',
          500: 'var(--color-secondary)',
          600: 'rgba(var(--color-secondary-rgb), 0.8)',
          700: 'rgba(var(--color-secondary-rgb), 0.7)',
          800: 'rgba(var(--color-secondary-rgb), 0.6)',
          900: 'rgba(var(--color-secondary-rgb), 0.5)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          50: 'rgba(var(--color-accent-rgb), 0.05)',
          100: 'rgba(var(--color-accent-rgb), 0.1)',
          200: 'rgba(var(--color-accent-rgb), 0.2)',
          300: 'rgba(var(--color-accent-rgb), 0.3)',
          400: 'rgba(var(--color-accent-rgb), 0.4)',
          500: 'var(--color-accent)',
          600: 'rgba(var(--color-accent-rgb), 0.8)',
          700: 'rgba(var(--color-accent-rgb), 0.7)',
          800: 'rgba(var(--color-accent-rgb), 0.6)',
          900: 'rgba(var(--color-accent-rgb), 0.5)',
        },
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        background: '#F8FAFC',
        surface: '#FFFFFF',
        text: {
          DEFAULT: '#1E293B',
          light: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
}
