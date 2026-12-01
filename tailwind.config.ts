import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        vice: {
          pink: 'var(--vice-pink)',
          cyan: 'var(--vice-cyan)',
          orange: 'var(--vice-orange)',
          yellow: 'var(--vice-yellow)',
          violet: 'var(--vice-violet)',
          bg: 'var(--vice-bg)',
          surface: 'var(--vice-surface)',
          text: 'var(--vice-text)',
          muted: 'var(--vice-muted)',
          success: 'var(--vice-success)',
          danger: 'var(--vice-danger)',
        },
        app: {
          bg: 'var(--app-bg)',
          surface: 'var(--app-surface)',
          elevated: 'var(--app-elevated)',
          text: 'var(--app-text)',
          muted: 'var(--app-muted)',
          border: 'var(--app-border)',
          'border-strong': 'var(--app-border-strong)',
          accent: 'var(--accent)',
          'accent-strong': 'var(--accent-strong)',
          'accent-2': 'var(--accent-2)',
          success: 'var(--vice-success)',
          danger: 'var(--vice-danger)',
          warning: 'var(--vice-warning)',
        },
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        input: 'var(--radius-input)',
        card: 'var(--radius-card)',
        sheet: 'var(--radius-sheet)',
        chip: 'var(--radius-chip)',
      },
      fontFamily: {
        display: ['"Outfit"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['"Outfit"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['var(--text-xs)', { lineHeight: '1.5' }],
        sm: ['var(--text-sm)', { lineHeight: '1.5' }],
        base: ['var(--text-base)', { lineHeight: '1.5' }],
        lg: ['var(--text-lg)', { lineHeight: '1.4' }],
        xl: ['var(--text-xl)', { lineHeight: '1.3' }],
        '2xl': ['var(--text-2xl)', { lineHeight: '1.2' }],
        '3xl': ['var(--text-3xl)', { lineHeight: '1.1' }],
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        accent: 'var(--shadow-accent)',
        glow: 'var(--shadow-accent)',
      },
      backgroundImage: {
        sunset:
          'linear-gradient(180deg, #111323 0%, #7d2359 45%, #ff3d91 72%, #ff6b78 100%)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },
    },
  },
  plugins: [],
} satisfies Config
