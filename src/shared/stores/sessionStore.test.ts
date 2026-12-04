import { beforeEach, describe, expect, it } from 'vitest'
import { getSessionFirstName, useSessionStore } from './sessionStore'

describe('sessionStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.setState({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      expiresAt: null,
      _hasHydrated: true,
    })
  })

  it('persists the backend session and logs out', () => {
    useSessionStore.getState().loginSession({
      accessToken: 'access-token',
      tokenType: 'Bearer',
      expiresIn: 900,
      user: {
        id: '1',
        email: 'a@b.com',
        username: 'a_b',
        profiles: [{ id: 1, name: 'Pasajero' }],
      },
    })

    const state = useSessionStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.accessToken).toBe('access-token')
    expect(state.expiresAt).toBeGreaterThan(Date.now())
    expect(state.user?.name).toBe('a_b')
    expect(state.user?.email).toBe('a@b.com')
    expect(state.user?.profiles).toEqual([{ id: 1, name: 'Pasajero' }])

    useSessionStore.getState().setProfiles([
      { id: 1, name: 'Pasajero' },
      { id: 2, name: 'ClienteDelivery' },
    ])
    expect(useSessionStore.getState().user?.profiles).toHaveLength(2)

    useSessionStore.getState().logout()
    expect(useSessionStore.getState().isAuthenticated).toBe(false)
    expect(useSessionStore.getState().accessToken).toBeNull()
    expect(useSessionStore.getState().user).toBeNull()
  })

  it('uses the person name for display and keeps the username unchanged', () => {
    useSessionStore.getState().loginSession({
      accessToken: 'access-token',
      user: {
        id: '2',
        username: 'lowercase_user',
        firstName: 'María',
        lastName: 'Pérez',
      },
    })

    const user = useSessionStore.getState().user
    expect(user?.name).toBe('María Pérez')
    expect(user?.firstName).toBe('María')
    expect(user?.username).toBe('lowercase_user')
  })

  it('does not treat a username-derived display name as a first name', () => {
    expect(
      getSessionFirstName({
        name: 'Abrahamalmeida',
        username: 'abrahamalmeida',
      }),
    ).toBeUndefined()

    expect(
      getSessionFirstName({
        name: 'Abraham Almeida',
        username: 'abrahamalmeida',
      }),
    ).toBe('Abraham')
  })
})
