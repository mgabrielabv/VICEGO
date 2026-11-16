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
          text: 'var(--vice-text)',
          muted: 'var(--vice-muted)',
          success: 'var(--vice-success)',
          danger: 'var(--vice-danger)',
        },
      },
      borderRadius: {
        input: '12px',
        card: '20px',
        sheet: '28px',
        chip: '999px',
      },
      fontFamily: {
        display: ['"Audiowide"', 'system-ui', 'sans-serif'],
        body: ['"Outfit"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 12px var(--glow), 0 0 32px color-mix(in srgb, var(--glow) 50%, transparent)',
      },
      backgroundImage: {
        sunset: 'linear-gradient(180deg, #2B0A4A 0%, #FF2E93 55%, #FF8A3D 80%, #FFD23F 100%)',
      },
    },
  },
  plugins: [],
} satisfies Config
