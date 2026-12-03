export type Id = string

export type Address = {
  id: Id
  label?: string
  line1: string
  lat: number
  lng: number
  notes?: string
}

export type RideType = 'basic' | 'comfort' | 'xl' | 'moto'

export type RideQuote = {
  type: RideType
  price: number
  etaMin: number
  seats: number
  distanceKm: number
  durationMin: number
  routeCoords: [number, number][]
}

export type TripStatus = 'searching' | 'driver_assigned' | 'arriving' | 'in_trip' | 'completed' | 'cancelled'

export type Driver = {
  id: Id
  name: string
  rating: number
  plate: string
  vehicle: string
  color: string
  photoUrl: string
  lat: number
  lng: number
}

export type Trip = {
  id: Id
  origin: Address
  destination: Address
  type: RideType
  price: number
  distanceKm: number
  durationMin: number
  status: TripStatus
  driver?: Driver
  routeCoords: [number, number][]
  createdAt: string
  cancelledReason?: string
}

export type PlaceSuggestion = {
  id: string
  name: string
  line1: string
  lat: number
  lng: number
  /** Zona del backend asociada; necesaria para `REQUEST_TRIP`. */
  zoneId?: number
}
