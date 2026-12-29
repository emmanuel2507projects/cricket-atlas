import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Source Serif 4', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        navy: {
          DEFAULT: '#1A3A5C',
          50: '#EEF3F8',
          100: '#D1E0ED',
          200: '#A3C2DB',
          300: '#75A3CA',
          400: '#4785B8',
          500: '#1A3A5C',
          600: '#152F4A',
          700: '#102438',
          800: '#0B1826',
          900: '#050D14',
        },
        teal: {
          DEFAULT: '#2A6B5C',
          50: '#EDF5F3',
          100: '#C8E5DF',
          200: '#91CBBF',
          300: '#5AB19F',
          400: '#2A6B5C',
          500: '#22564A',
          600: '#1A4038',
          700: '#112B25',
          800: '#091613',
          900: '#040A07',
        },
        ochre: {
          DEFAULT: '#B87333',
          50: '#FBF4EC',
          100: '#F3DEC0',
          200: '#E7BC82',
          300: '#D99A44',
          400: '#B87333',
          500: '#935C29',
          600: '#6E441E',
          700: '#492D14',
          800: '#251609',
          900: '#120B05',
        },
        surface: {
          DEFAULT: '#FAFAF8',
          raised: '#F2F2EF',
          sunken: '#E8E8E4',
        },
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      maxWidth: {
        'content': '1280px',
        'narrow': '768px',
      },
      boxShadow: {
        'sm': '0 1px 3px rgba(15, 25, 35, 0.08), 0 1px 2px rgba(15, 25, 35, 0.06)',
        'md': '0 4px 12px rgba(15, 25, 35, 0.08), 0 2px 4px rgba(15, 25, 35, 0.06)',
        'lg': '0 8px 24px rgba(15, 25, 35, 0.10), 0 4px 8px rgba(15, 25, 35, 0.06)',
        'focus': '0 0 0 3px rgba(26, 58, 92, 0.25)',
        'map': '0 2px 8px rgba(15, 25, 35, 0.15)',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-in-right': 'slideInRight 0.25s ease-out',
        'slide-in-up': 'slideInUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(16px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
