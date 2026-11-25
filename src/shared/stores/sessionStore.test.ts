import { describe, expect, it, beforeEach } from 'vitest'
import { useSessionStore } from './sessionStore'

describe('sessionStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.setState({ user: null, isAuthenticated: false, pendingContact: null, _hasHydrated: true })
  })

  it('sets pending contact and logs in/out', () => {
    useSessionStore.getState().setPendingContact({ type: 'email', value: 'a@b.com' })
    expect(useSessionStore.getState().pendingContact?.value).toBe('a@b.com')
    useSessionStore.getState().login({ id: '1', name: 'User', email: 'a@b.com' })
    expect(useSessionStore.getState().isAuthenticated).toBe(true)
    expect(useSessionStore.getState().user?.name).toBe('User')
    useSessionStore.getState().logout()
    expect(useSessionStore.getState().isAuthenticated).toBe(false)
    expect(useSessionStore.getState().user).toBeNull()
  })
})
