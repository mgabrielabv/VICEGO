import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../shared/lib/i18n'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import LoginPage from './LoginPage'

import { ProtectedRoute } from '../../app/router/ProtectedRoute'

function Protected() {
  return <div>HOME_PROTECTED</div>
}

function DeepTarget() {
  return <div>DEEP_TARGET_CART</div>
}

function App({ initialEntries = ['/auth'] }: { initialEntries?: string[] }) {
  return (
    <MemoryRouter initialEntries={initialEntries} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/auth" element={<LoginPage />} />
        <Route path="/onboarding" element={<div>ONBOARDING</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/go" element={<Protected />} />
          <Route path="/go/cart" element={<DeepTarget />} />
        </Route>
        <Route path="/" element={<div>VICE_HOME</div>} />
      </Routes>
    </MemoryRouter>
  )
}

function sessionResponse() {
  return new Response(
    JSON.stringify({
      ok: true,
      data: {
        accessToken: 'access-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: {
          id: 'u1',
          username: 'vice_user',
          email: 'test@vice.app',
          profiles: [{ id: 1, name: 'Pasajero' }],
        },
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByPlaceholderText(/admin_prueba/i), 'admin_prueba')
  await user.type(screen.getByPlaceholderText('••••••••'), 'Password123')
  await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))
}

describe('auth flow', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.setState({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      expiresAt: null,
      _hasHydrated: true,
    })
    useAppStore.setState({ onboardingDone: true, lastProduct: 'go', _hasHydrated: true })
    vi.restoreAllMocks()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  })

  it('login guarda la sesión del backend y permite la ruta protegida', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(sessionResponse())

    render(<App />)
    await signIn(user)

    await waitFor(() => expect(useSessionStore.getState().isAuthenticated).toBe(true))
    expect(useSessionStore.getState().user?.email).toBe('test@vice.app')
    expect(useSessionStore.getState().accessToken).toBe('access-token')
    expect(localStorage.getItem('vice-session')).toContain('"isAuthenticated":true')
    expect(localStorage.getItem('vice-session')).toContain('access-token')

    const [url, init] = fetchSpy.mock.calls[0]!
    expect(String(url)).toContain('/api/auth/login')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      identifier: 'admin_prueba',
      password: 'Password123',
    })

    await screen.findByText('VICE_HOME')
  })

  it('respeta state.from tras iniciar sesión desde una ruta protegida', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(sessionResponse())

    render(<App initialEntries={['/go/cart']} />)
    await signIn(user)

    await screen.findByText('DEEP_TARGET_CART')
  })
})
