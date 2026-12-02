import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Address, Trip } from './types'

type RidesState = {
  activeTrip: Trip | null
  history: Trip[]
  savedPlaces: Address[]
  setActiveTrip: (t: Trip | null) => void
  upsertTrip: (t: Trip) => void
  addHistory: (t: Trip) => void
  addSavedPlace: (place: Address) => void
  removeSavedPlace: (id: string) => void
}

export const useRidesStore = create<RidesState>()(
  persist(
    (set, get) => ({
      activeTrip: null,
      history: [],
      savedPlaces: [
        { id: 'home', label: 'Casa', line1: 'Av. Bella Vista, Maracaibo', lat: 10.666, lng: -71.612 },
        { id: 'work', label: 'Trabajo', line1: 'C.C. Sambil Maracaibo', lat: 10.671, lng: -71.627 },
      ],
      setActiveTrip: (activeTrip) => set({ activeTrip }),
      upsertTrip: (t) => {
        const { history } = get()
        const exists = history.some((h) => h.id === t.id)
        set({
          activeTrip: t.status === 'completed' || t.status === 'cancelled' ? null : t,
          history: exists ? history.map((h) => (h.id === t.id ? t : h)) : [t, ...history],
        })
      },
      addHistory: (t) => set((s) => ({ history: [t, ...s.history.filter((h) => h.id !== t.id)] })),
      addSavedPlace: (place) =>
        set((s) => ({
          savedPlaces: [place, ...s.savedPlaces.filter((p) => p.id !== place.id)],
        })),
      removeSavedPlace: (id) =>
        set((s) => ({
          savedPlaces: s.savedPlaces.filter((p) => p.id !== id),
        })),
    }),
    { name: 'vice-rides' },
  ),
)
