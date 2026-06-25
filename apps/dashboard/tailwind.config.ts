import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../libs/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      // shadcn/ui CSS variable tokens
      colors: {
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
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // Kinetic Intelligence design tokens
        'ki-primary': '#3525cd',
        'ki-primary-container': '#4f46e5',
        'ki-primary-fixed': '#e2dfff',
        'ki-primary-fixed-dim': '#c3c0ff',
        'ki-on-primary': '#ffffff',
        'ki-on-primary-container': '#dad7ff',
        'ki-on-primary-fixed': '#0f0069',
        'ki-secondary': '#006c49',
        'ki-secondary-fixed': '#6ffbbe',
        'ki-secondary-fixed-dim': '#4edea3',
        'ki-on-secondary': '#ffffff',
        'ki-tertiary': '#41485e',
        'ki-tertiary-container': '#586076',
        'ki-on-tertiary': '#ffffff',
        'ki-surface': '#f7f9fb',
        'ki-surface-dim': '#d8dadc',
        'ki-surface-bright': '#f7f9fb',
        'ki-surface-container': '#eceef0',
        'ki-surface-container-low': '#f2f4f6',
        'ki-surface-container-high': '#e6e8ea',
        'ki-surface-container-highest': '#e0e3e5',
        'ki-surface-container-lowest': '#ffffff',
        'ki-on-surface': '#191c1e',
        'ki-on-surface-variant': '#464555',
        'ki-outline': '#777587',
        'ki-outline-variant': '#c7c4d8',
        'ki-inverse-surface': '#2d3133',
        'ki-inverse-on-surface': '#eff1f3',
        'ki-error': '#ba1a1a',
        'ki-on-error': '#ffffff',
        'ki-error-container': '#ffdad6',
      },
      fontFamily: {
        geist: ['var(--font-geist)', 'system-ui', 'sans-serif'],
        inter: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
