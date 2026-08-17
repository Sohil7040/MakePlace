import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: ['SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'monospace'],
      },
      colors: {
        align: {
          bg: '#F8F9FA',
          surface: '#FFFFFF',
          surfaceSec: '#F0F4F8',
          border: '#E1E8ED',
          textPri: '#2C3E50',
          textSec: '#6B7C93',
          textMut: '#94A3B8',
          accent: '#4A90E2',
          accentSoft: '#EBF2FC',
          accentHover: '#3A7BD5',
          success: '#7ED321',
          successSoft: '#ECFDF5',
          warning: '#F5A623',
          warningSoft: '#FFF7ED',
          error: '#E74C3C',
          errorSoft: '#FEF2F2',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        card: '0 1px 3px rgba(0, 0, 0, 0.08)',
        'card-md': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'card-lg': '0 4px 12px rgba(0, 0, 0, 0.10)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
