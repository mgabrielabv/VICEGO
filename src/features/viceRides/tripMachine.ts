import type { TripStatus } from './types'

export const tripTransitions: Record<TripStatus, TripStatus[]> = {
  searching: ['driver_assigned', 'cancelled'],
  driver_assigned: ['arriving', 'cancelled'],
  arriving: ['in_trip', 'cancelled'],
  in_trip: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export function canTransition(from: TripStatus, to: TripStatus) {
  return tripTransitions[from].includes(to)
}

export function nextStatus(from: TripStatus): TripStatus | null {
  const map: Partial<Record<TripStatus, TripStatus>> = {
    searching: 'driver_assigned',
    driver_assigned: 'arriving',
    arriving: 'in_trip',
    in_trip: 'completed',
  }
  return map[from] ?? null
}

export function isTerminal(status: TripStatus) {
  return status === 'completed' || status === 'cancelled'
}
