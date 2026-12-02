import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Product = 'go' | 'rides'

export type LiveActivity = { app: Product; message: string; to: string } | null

type AppState = {
  lastProduct: Product
  theme: 'dark' | 'light'
  onboardingDone: boolean
  tutorialVersion: number
  sidebarCollapsed: boolean
  lastRoute: Record<Product, string>
  hapticsEnabled: boolean
  soundEnabled: boolean
  liveActivity: LiveActivity
  _hasHydrated: boolean
  setLastProduct: (p: Product) => void
  setTheme: (t: 'dark' | 'light') => void
  setOnboardingDone: (v: boolean) => void
  requestTutorial: () => void
  setSidebarCollapsed: (v: boolean) => void
  toggleSidebar: () => void
  setLastRoute: (app: Product, path: string) => void
  setHapticsEnabled: (v: boolean) => void
  setSoundEnabled: (v: boolean) => void
  setLiveActivity: (a: LiveActivity) => void
  setHasHydrated: (v: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lastProduct: 'go',
      theme: 'light',
      onboardingDone: false,
      tutorialVersion: 0,
      sidebarCollapsed: false,
      lastRoute: { go: '/go', rides: '/rides' },
      hapticsEnabled: false,
      soundEnabled: false,
      liveActivity: null,
      _hasHydrated: false,
      setLastProduct: (lastProduct) => set({ lastProduct }),
      setTheme: (theme) => set({ theme }),
      setOnboardingDone: (onboardingDone) => set({ onboardingDone }),
      requestTutorial: () => set({ onboardingDone: false, tutorialVersion: Date.now() }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setLastRoute: (app, path) =>
        set((s) => ({ lastRoute: { ...s.lastRoute, [app]: path } })),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setLiveActivity: (liveActivity) => set({ liveActivity }),
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: 'vice-app',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    },
  ),
)
