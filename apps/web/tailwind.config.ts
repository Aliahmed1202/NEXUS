import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: '#07111F',
          surface: '#0D1B2A',
          elevated: '#13263A',
          primary: '#22D3EE',
          secondary: '#3B82F6',
          text: '#F1F5F9',
          muted: '#94A3B8',
          success: '#22C55E',
          warning: '#F59E0B',
          critical: '#EF4444',
          border: '#22364B',
        },
      },
    },
  },
  plugins: [],
};

export default config;
