import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '../../shared/stores/appStore'
import { applyAppMeta, appMeta } from '../../shared/lib/motion'
import { GoShell } from './GoShell'
import { RidesShell } from './RidesShell'
import { AppSwitchContext } from '../switch/AppSwitchContext'

vi.mock('../../shared/hooks/useReducedMotion', () => ({ useReducedMotion: () => false }))

const switchCtx = { switchTo: () => {}, isSwitching: false }

describe('app shells', () => {
  beforeEach(() => {
    document.title = ''
    document.head.innerHTML = '<meta name="theme-color" content="#000000" />'
    useAppStore.setState({
      sidebarCollapsed: false,
      lastRoute: { go: '/go', rides: '/rides' },
      lastProduct: 'go',
      liveActivity: null,
      _hasHydrated: true,
    })
  })

  it('GoShell aplica data-app="go" y meta de ViceGO', () => {
    render(
      <AppSwitchContext.Provider value={switchCtx}>
        <MemoryRouter initialEntries={['/go']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/go" element={<GoShell />}>
              <Route index element={<div>GO_HOME</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AppSwitchContext.Provider>,
    )
    expect(document.querySelector('[data-app="go"]')).toBeTruthy()
    expect(document.querySelector('nav[aria-label="Principal ViceGO"]')).toBeTruthy()
    expect(document.title).toBe(appMeta.go.title)
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(appMeta.go.themeColor)
  })

  it('RidesShell aplica data-app="rides" y meta de ViceRides', () => {
    render(
      <AppSwitchContext.Provider value={switchCtx}>
        <MemoryRouter initialEntries={['/rides']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/rides" element={<RidesShell />}>
              <Route index element={<div>RIDES_HOME</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AppSwitchContext.Provider>,
    )
    expect(document.querySelector('[data-app="rides"]')).toBeTruthy()
    expect(document.querySelector('[data-rides-dark]')).toBeNull()
    expect(document.querySelector('nav[aria-label="Principal ViceRides"]')).toBeTruthy()
    expect(document.title).toBe(appMeta.rides.title)
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(appMeta.rides.themeColor)
  })

  it('RidesShell forceDark mantiene la experiencia ViceRides en midnight', () => {
    render(
      <AppSwitchContext.Provider value={switchCtx}>
        <MemoryRouter initialEntries={['/rides']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/rides" element={<RidesShell forceDark />}>
              <Route index element={<div>RIDES_HOME</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AppSwitchContext.Provider>,
    )
    expect(document.querySelector('[data-app="rides"][data-rides-dark="true"]')).toBeTruthy()
  })

  it('applyAppMeta cambia título y theme-color', () => {
    applyAppMeta('rides')
    expect(document.title).toBe('ViceRides')
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(appMeta.rides.themeColor)
  })
})
