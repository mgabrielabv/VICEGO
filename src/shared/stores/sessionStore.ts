import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SessionUser = { id: string; name: string; email?: string; phone?: string }

type SessionState = {
  user: SessionUser | null
  isAuthenticated: boolean
  pendingContact: { type: 'email' | 'phone'; value: string } | null
  _hasHydrated: boolean
  setPendingContact: (contact: { type: 'email' | 'phone'; value: string } | null) => void
  login: (user: SessionUser) => void
  logout: () => void
  setHasHydrated: (v: boolean) => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      pendingContact: null,
      _hasHydrated: false,
      setPendingContact: (pendingContact) => set({ pendingContact }),
      login: (user) => set({ user, isAuthenticated: true, pendingContact: null }),
      logout: () => set({ user: null, isAuthenticated: false, pendingContact: null }),
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'vice-session',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    },
  ),
)
