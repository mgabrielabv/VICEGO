import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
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
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  )
  return (
    <QueryClientProvider client={client}>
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
    </QueryClientProvider>
  )
}

function citiesResponse() {
  return new Response(
    JSON.stringify({
      ok: true,
      data: [{ id: 464, name: 'Maracaibo', stateId: 452, stateName: 'Zulia' }],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}

function registerResponse() {
  return new Response(
    JSON.stringify({
      ok: true,
      data: {
        userId: 'u1',
        email: 'test@vice.app',
        username: 'vice_user',
        profiles: [{ id: 1, name: 'Pasajero' }],
      },
    }),
    { status: 201, headers: { 'Content-Type': 'application/json' } },
  )
}

/** El registro consume ciudades + alta de cuenta; el login consume la sesión. */
function mockAuthFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input)
    if (url.includes('/api/auth/cities')) return citiesResponse()
    if (url.includes('/api/auth/register')) return registerResponse()
    const identifier = JSON.parse(String(init?.body ?? '{}')).identifier
    return sessionResponse(typeof identifier === 'string' ? identifier : undefined)
  })
}

function sessionResponse(username = 'vice_user') {
  return new Response(
    JSON.stringify({
      ok: true,
      data: {
        accessToken: 'access-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: {
          id: 'u1',
          username,
          email: 'test@vice.app',
          profiles: [{ id: 1, name: 'Pasajero' }],
        },
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  )
}

async function signIn(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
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
    const fetchSpy = mockAuthFetch()

    render(<App />)
    await signIn(user)

    await waitFor(() => expect(useSessionStore.getState().isAuthenticated).toBe(true))
    expect(useSessionStore.getState().user?.email).toBe('test@vice.app')
    expect(useSessionStore.getState().accessToken).toBe('access-token')
    expect(localStorage.getItem('vice-session')).toContain('"isAuthenticated":true')
    expect(localStorage.getItem('vice-session')).toContain('access-token')

    const loginCall = fetchSpy.mock.calls.find(([input]) => String(input).includes('/api/auth/login'))
    expect(loginCall).toBeDefined()
    const [url, init] = loginCall!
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
    mockAuthFetch()

    render(<App initialEntries={['/go/cart']} />)
    await signIn(user)

    await screen.findByText('DEEP_TARGET_CART')
  })

  it('lleva al inicio VICE aunque el onboarding estuviera pendiente', async () => {
    const user = userEvent.setup()
    mockAuthFetch()
    useAppStore.setState({ onboardingDone: false })

    render(<App />)
    await signIn(user)

    await screen.findByText('VICE_HOME')
    expect(useAppStore.getState().onboardingDone).toBe(true)
  })

  it('registra la cuenta en tres pasos y entra a VICE', async () => {
    const user = userEvent.setup()
    const fetchSpy = mockAuthFetch()

    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    await screen.findByText('Crea tu cuenta.')

    await user.type(screen.getByLabelText('Nombre'), 'Valeria')
    await user.type(screen.getByLabelText('Apellido'), 'Mendoza')
    await user.type(screen.getByLabelText('Cédula'), 'V-12345678')
    await user.type(screen.getByLabelText('Teléfono'), '+584121234567')
    await user.type(screen.getByLabelText('Correo electrónico'), 'valeria@vice.app')
    await user.type(screen.getByLabelText('Usuario'), 'valeria')
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await screen.findByText('Protege tu cuenta.')
    await user.type(screen.getByLabelText('Nueva contraseña'), 'Password123')
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'Password123')
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await screen.findByText('Personaliza tu perfil.')
    const citySelect = screen.getByLabelText('Zona principal') as HTMLSelectElement
    await waitFor(() => expect(citySelect.value).toBe('464'))
    await user.click(screen.getByRole('button', { name: /ViceRides/i }))
    await user.click(screen.getByRole('button', { name: /finalizar registro/i }))

    await screen.findByText('VICE_HOME')
    expect(
      fetchSpy.mock.calls.some(([input]) => String(input).includes('/api/auth/register')),
    ).toBe(true)
    expect(useSessionStore.getState().isAuthenticated).toBe(true)
    expect(useSessionStore.getState().user).toMatchObject({
      name: 'Valeria Mendoza',
      firstName: 'Valeria',
      lastName: 'Mendoza',
      username: 'valeria',
    })
    expect(useAppStore.getState().lastProduct).toBe('rides')
  })
})
