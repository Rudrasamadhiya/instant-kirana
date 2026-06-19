import type { Config } from 'tailwindcss';

// Instant Kirana · "Warm Editorial" — forest green, saffron, cream paper
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F6F2',
          100: '#E3EFE6',
          200: '#C4DECC',
          400: '#4E8B6C',
          500: '#2E6F4E',
          600: '#1E5B3F',
          700: '#143F2B',
          900: '#0E2C1F',
        },
        accent: {
          50: '#FDF6EB',
          100: '#FBEDD7',
          400: '#F0A23C',
          500: '#E8870E',
          600: '#C56F08',
          700: '#9C5708',
        },
        ink: {
          900: '#23201A',
          700: '#3A3528',
          500: '#5D574B',
          400: '#8C8472',
          200: '#E8E0CF',
          100: '#F1EADA',
          50: '#F7F2E8',
        },
        cream: '#F7F2E8',
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(58,49,32,0.04), 0 8px 24px rgba(58,49,32,0.07)',
        ring: '0 0 0 4px rgba(30,91,63,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
export default config;
