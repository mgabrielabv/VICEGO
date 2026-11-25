import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './appStore'

describe('appStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({
      sidebarCollapsed: false,
      lastRoute: { go: '/go', rides: '/rides' },
      lastProduct: 'go',
      hapticsEnabled: false,
      soundEnabled: false,
      liveActivity: null,
      _hasHydrated: true,
    })
  })

  it('toggles and persists sidebar collapsed state', () => {
    expect(useAppStore.getState().sidebarCollapsed).toBe(false)
    useAppStore.getState().toggleSidebar()
    expect(useAppStore.getState().sidebarCollapsed).toBe(true)
    const stored = localStorage.getItem('vice-app')
    expect(stored).toBeTruthy()
    expect(stored).toContain('"sidebarCollapsed":true')
  })

  it('stores and restores lastRoute per app', () => {
    useAppStore.getState().setLastRoute('go', '/go/cart')
    useAppStore.getState().setLastRoute('rides', '/rides/history')
    expect(useAppStore.getState().lastRoute.go).toBe('/go/cart')
    expect(useAppStore.getState().lastRoute.rides).toBe('/rides/history')
    const stored = localStorage.getItem('vice-app')
    expect(stored).toContain('/go/cart')
    expect(stored).toContain('/rides/history')
  })
})
