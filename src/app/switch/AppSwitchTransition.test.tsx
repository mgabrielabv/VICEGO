import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { ProtectedRoute } from '../router/ProtectedRoute'
import { GoShell } from '../shells/GoShell'
import { RidesShell } from '../shells/RidesShell'
import { useTrackRoute } from '../shells/useTrackRoute'
import { AppSwitchTransition } from './AppSwitchTransition'
import { useAppSwitch } from './useAppSwitch'

let reduced = false
vi.mock('../../shared/hooks/useReducedMotion', () => ({
  useReducedMotion: () => reduced,
}))

function Trigger() {
  const { switchTo } = useAppSwitch()
  const loc = useLocation()
  useTrackRoute(loc.pathname.startsWith('/rides') ? 'rides' : 'go')
  return (
    <div>
      <div data-testid="path">{loc.pathname}</div>
      <button onClick={() => switchTo({ to: 'rides' })}>to-rides</button>
      <button onClick={() => switchTo({ to: 'go' })}>to-go</button>
    </div>
  )
}

function ProductAwareProfile() {
  const activeProduct = useAppStore((state) => state.lastProduct)
  const { switchTo } = useAppSwitch()
  const location = useLocation()
  return (
    <>
      <div data-testid="path">{location.pathname}</div>
      <button type="button" onClick={() => switchTo({ to: activeProduct === 'go' ? 'rides' : 'go' })}>
        switch-from-{activeProduct}-profile
      </button>
    </>
  )
}

function ProductRoutes() {
  const location = useLocation()
  return (
    <Routes location={location}>
      <Route path="/auth" element={<p>AUTH</p>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/go" element={<GoShell />}>
          <Route index element={<p>GO_HOME</p>} />
        </Route>
        <Route path="/rides" element={<RidesShell forceDark />}>
          <Route index element={<p>RIDES_HOME</p>} />
        </Route>
      </Route>
    </Routes>
  )
}

describe('AppSwitchTransition (reduced-motion)', () => {
  afterEach(() => {
    reduced = false
    vi.useRealTimers()
    act(() => {
      useAppStore.setState({
        lastRoute: { go: '/go', rides: '/rides' },
        lastProduct: 'go',
        hapticsEnabled: false,
        soundEnabled: false,
      })
      useSessionStore.setState({
        user: null,
        isAuthenticated: false,
        accessToken: null,
        expiresAt: null,
        _hasHydrated: true,
      })
    })
  })

  it('usa crossfade corto y navega cuando prefers-reduced-motion está activo', async () => {
    reduced = true
    vi.useFakeTimers()
    render(
      <MemoryRouter initialEntries={['/go']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/go" element={<Trigger />} />
            <Route path="/rides" element={<Trigger />} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('path').textContent).toBe('/go')
    act(() => {
      screen.getByText('to-rides').click()
    })
    // reduced path: navigation happens and crossfade finishes quickly (~200ms)
    await act(async () => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId('path').textContent).toBe('/rides')
  })

  it('mantiene /profile al cambiar de producto aunque las rutas guardadas sean compartidas', () => {
    reduced = true
    useAppStore.setState({
      lastRoute: { go: '/profile', rides: '/profile' },
      lastProduct: 'go',
      hapticsEnabled: false,
      soundEnabled: false,
    })
    render(
      <MemoryRouter initialEntries={['/profile']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/profile" element={<Trigger />} />
            <Route path="/go" element={<Trigger />} />
            <Route path="/rides" element={<Trigger />} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    act(() => {
      screen.getByText('to-rides').click()
    })

    expect(screen.getByTestId('path').textContent).toBe('/profile')
    expect(useAppStore.getState().lastProduct).toBe('rides')
  })

  it('no guarda la ruta compartida del perfil como última ruta del producto', () => {
    reduced = true
    useAppStore.setState({
      lastRoute: { go: '/go/cart', rides: '/rides/history' },
      lastProduct: 'go',
      hapticsEnabled: false,
      soundEnabled: false,
    })
    render(
      <MemoryRouter initialEntries={['/profile']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/profile" element={<Trigger />} />
            <Route path="/go/*" element={<Trigger />} />
            <Route path="/rides/*" element={<Trigger />} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    expect(useAppStore.getState().lastRoute.go).toBe('/go/cart')
    expect(useAppStore.getState().lastRoute.rides).toBe('/rides/history')
  })

  it('mantiene el perfil visible cuando lastProduct cambia de shell', () => {
    reduced = true
    useAppStore.setState({
      lastRoute: { go: '/go/cart', rides: '/rides/history' },
      lastProduct: 'go',
      hapticsEnabled: false,
      soundEnabled: false,
    })
    render(
      <MemoryRouter initialEntries={['/profile']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/profile" element={<ProductAwareProfile />} />
            <Route path="/go/cart" element={<p>GO CART</p>} />
            <Route path="/rides/history" element={<p>RIDES HISTORY</p>} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    act(() => {
      screen.getByText('switch-from-go-profile').click()
    })

    expect(screen.getByText('switch-from-rides-profile')).toBeInTheDocument()
    expect(screen.getByTestId('path').textContent).toBe('/profile')
    expect(screen.queryByText('RIDES HISTORY')).not.toBeInTheDocument()
  })

  it('cambia entre los shells y conserva contenido en ambas rutas protegidas', async () => {
    reduced = true
    useAppStore.setState({
      lastProduct: 'go',
      lastRoute: { go: '/go', rides: '/rides' },
      onboardingDone: true,
      hapticsEnabled: false,
      soundEnabled: false,
    })
    useSessionStore.setState({
      user: { id: 'user-1', name: 'Usuario', profiles: [] },
      isAuthenticated: true,
      accessToken: 'token',
      expiresAt: null,
      _hasHydrated: true,
    })
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/go']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <ProductRoutes />
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    expect(await screen.findByText('GO_HOME')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Rides' }))
    expect(await screen.findByText('RIDES_HOME')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'GO' }))
    expect(await screen.findByText('GO_HOME')).toBeInTheDocument()
  })
})
