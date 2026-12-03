import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SessionProfile = { id: number; name: string }

export type SessionUser = {
  id: string
  name: string
  email?: string
  phone?: string
  username?: string
  profiles: SessionProfile[]
}

export type SessionPayload = {
  accessToken: string
  tokenType?: string
  expiresIn?: number
  user: {
    id: string
    email?: string
    username?: string
    profiles?: SessionProfile[]
  }
}

type SessionState = {
  user: SessionUser | null
  isAuthenticated: boolean
  accessToken: string | null
  expiresAt: number | null
  _hasHydrated: boolean
  loginSession: (session: SessionPayload) => void
  setProfiles: (profiles: SessionProfile[]) => void
  logout: () => void
  setHasHydrated: (v: boolean) => void
}

function displayName(username?: string, email?: string): string {
  if (username) {
    return username
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  }
  return email?.split('@')[0] ?? 'Usuario VICE'
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      expiresAt: null,
      _hasHydrated: false,
      loginSession: (session) =>
        set({
          user: {
            id: session.user.id,
            name: displayName(session.user.username, session.user.email),
            email: session.user.email,
            username: session.user.username,
            profiles: session.user.profiles ?? [],
          },
          isAuthenticated: true,
          accessToken: session.accessToken,
          expiresAt: session.expiresIn ? Date.now() + session.expiresIn * 1000 : null,
        }),
      setProfiles: (profiles) =>
        set((state) => (state.user ? { user: { ...state.user, profiles } } : state)),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          accessToken: null,
          expiresAt: null,
        }),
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
