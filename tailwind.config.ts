import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f6f4',
          100: '#e3e8e2',
          200: '#c6d1c4',
          300: '#a0b39c',
          400: '#79936f',
          500: '#5a7650',
          600: '#455d3d',
          700: '#374a32',
          800: '#2d3c2a',
          900: '#263223',
          950: '#131a11',
        },
        accent: {
          400: '#c9a24b',
          500: '#b8903a',
          600: '#9a742b',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      maxWidth: {
        content: '1280px',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
