export const motionTokens = {
  durations: {
    fast: 0.2,
    base: 0.35,
    appExit: 0.35,
    appSwitcher: 0.25,
    appEnter: 0.8,
    appEnterRepeat: 0.4,
  },
  easing: [0.22, 1, 0.36, 1] as const,
  spring: { type: 'spring' as const, stiffness: 260, damping: 30 },
}

export const appMeta = {
  go: {
    title: 'ViceGO',
    themeColor: '#2B0A4A',
    accent: '#FF8A3D',
    accentAlt: '#FF2E93',
  },
  rides: {
    title: 'ViceRides',
    themeColor: '#061226',
    accent: '#00E5FF',
    accentAlt: '#7B2FFF',
  },
} as const

export function applyAppMeta(app: 'go' | 'rides') {
  const meta = appMeta[app]
  document.title = meta.title
  const theme = document.querySelector('meta[name="theme-color"]')
  if (theme) theme.setAttribute('content', meta.themeColor)
}
