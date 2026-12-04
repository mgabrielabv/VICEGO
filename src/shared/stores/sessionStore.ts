import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SessionProfile = { id: number; name: string }

export type SessionUser = {
  id: string
  name: string
  firstName?: string
  lastName?: string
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
    name?: string
    firstName?: string
    lastName?: string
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

function displayName(user: SessionPayload['user']): string {
  const fullName = [user.firstName, user.lastName]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(' ')

  return fullName || user.name?.trim() || user.username || user.email?.split('@')[0] || 'Usuario VICE'
}

export function getSessionFirstName(
  user: Pick<SessionUser, 'firstName' | 'name' | 'username'> | null,
): string | undefined {
  const firstName = user?.firstName?.trim()
  if (firstName) return firstName

  const name = user?.name?.trim()
  if (!user || !name) return undefined

  const normalize = (value: string) => value.toLowerCase().replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (user.username && normalize(name) === normalize(user.username)) return undefined

  return name.split(/\s+/)[0]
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
            name: displayName(session.user),
            ...(session.user.firstName?.trim()
              ? { firstName: session.user.firstName.trim() }
              : session.user.name?.trim()
                ? { firstName: session.user.name.trim().split(/\s+/)[0] }
                : {}),
            ...(session.user.lastName?.trim() ? { lastName: session.user.lastName.trim() } : {}),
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
