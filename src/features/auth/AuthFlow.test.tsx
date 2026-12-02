import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../../shared/lib/i18n'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import LoginPage from './LoginPage'
import OtpPage from './OtpPage'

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
        <Route path="/auth/otp" element={<OtpPage />} />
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

describe('auth flow', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.setState({ user: null, isAuthenticated: false, pendingContact: null, _hasHydrated: true })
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

  it('login -> otp guarda sesión y permite ruta protegida', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, contact: 'test@vice.app' }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, user: { id: 'u1', name: 'Vice User', email: 'test@vice.app' } }), { status: 200, headers: { 'Content-Type': 'application/json' } }))

    render(<App />)

    await user.type(screen.getByPlaceholderText(/tu@correo\.com/i), 'test@vice.app')
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await screen.findByPlaceholderText('123456')
    await user.type(screen.getByPlaceholderText('123456'), '123456')
    await user.click(screen.getByRole('button', { name: /verificar/i }))

    await waitFor(() => expect(useSessionStore.getState().isAuthenticated).toBe(true))
    expect(useSessionStore.getState().user?.email).toBe('test@vice.app')
    expect(localStorage.getItem('vice-session')).toContain('"isAuthenticated":true')
    // Without a deep link the user lands on the shared VICE home, not directly in a product.
    await screen.findByText('VICE_HOME')
  })

  it('respeta state.from tras login -> otp desde ruta protegida', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, contact: 'test@vice.app' }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, user: { id: 'u1', name: 'Vice User', email: 'test@vice.app' } }), { status: 200, headers: { 'Content-Type': 'application/json' } }))

    render(<App initialEntries={['/go/cart']} />)

    await user.type(screen.getByPlaceholderText(/tu@correo\.com/i), 'test@vice.app')
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await screen.findByPlaceholderText('123456')
    await user.type(screen.getByPlaceholderText('123456'), '123456')
    await user.click(screen.getByRole('button', { name: /verificar/i }))

    await screen.findByText('DEEP_TARGET_CART')
  })
})
