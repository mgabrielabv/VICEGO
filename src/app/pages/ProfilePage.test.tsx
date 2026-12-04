import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '../../shared/lib/i18n'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { AppSwitchTransition } from '../switch/AppSwitchTransition'
import ProfilePage from './ProfilePage'

describe('ProfilePage logout', () => {
  beforeEach(() => {
    useSessionStore.setState({
      user: {
        id: 'user-1',
        name: 'Vice User',
        username: 'vice_user',
        profiles: [],
      },
      isAuthenticated: true,
      accessToken: 'access-token',
      expiresAt: null,
      _hasHydrated: true,
    })
    useAppStore.setState({
      lastProduct: 'go',
      lastRoute: { go: '/go', rides: '/rides' },
      onboardingDone: true,
      _hasHydrated: true,
    })
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('cierra la sesión local y abre auth sin esperar al backend', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/profile']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/auth" element={<p>AUTH SCREEN</p>} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'vice_user' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    expect(await screen.findByText('AUTH SCREEN')).toBeInTheDocument()
    expect(useSessionStore.getState().isAuthenticated).toBe(false)
  })
})
