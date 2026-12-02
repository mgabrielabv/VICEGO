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
    themeColor: '#F8F7FA',
    accent: '#FF3D91',
    accentAlt: '#FF6B78',
  },
  rides: {
    title: 'ViceRides',
    themeColor: '#F5F3FA',
    accent: '#7C3AED',
    accentAlt: '#A855F7',
  },
} as const

export function applyAppMeta(app: 'go' | 'rides') {
  const meta = appMeta[app]
  document.title = meta.title
  const theme = document.querySelector('meta[name="theme-color"]')
  if (theme) theme.setAttribute('content', meta.themeColor)
}

/** Metadata for the shared VICE ecosystem home. */
export const viceMeta = {
  title: 'VICE — Comida y viajes',
  themeColor: '#090817',
} as const

export function applyViceMeta() {
  document.title = viceMeta.title
  const theme = document.querySelector('meta[name="theme-color"]')
  if (theme) theme.setAttribute('content', viceMeta.themeColor)
}
