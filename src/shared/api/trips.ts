import type {
  Address,
  Driver,
  PlaceSuggestion,
  RideQuote,
  RideType,
  Trip,
  TripStatus,
} from '../../features/viceRides/types'
import { estimateDurationMin, haversineKm, seatsFor } from '../../features/viceRides/fare'
import { CITY } from '../lib/constants'
import { execute } from './client'
import { hashString, isoDate, listOf, numberValue, stringId } from './normalize'

/** Categorías del contrato `REQUEST_TRIP` (en inglés `camelCase`). */
export type BackendCategory = 'MOTO' | 'STANDARD' | 'EXECUTIVE'
export type BackendTripStatus = 'REQUESTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

export type ZonaItem = {
  id: number
  name: string
  cityId: number
  cityName?: string
  stateId?: number
  stateName?: string
  lat?: number | null
  lng?: number | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export type TripLocation = { lat?: number | null; lng?: number | null; address?: string | null }

export type TripItem = {
  id: string
  passengerUserId?: string
  driverId?: string | null
  originZoneId: number
  originZone: string
  origin?: TripLocation | null
  destinationZoneId: number
  destinationZone: string
  destination?: TripLocation | null
  category: BackendCategory
  currency?: string
  distanceKm: number
  baseFare?: number
  demandMultiplier?: number
  totalAmount: number
  status: BackendTripStatus
  cancelledBy?: 'PASSENGER' | 'DRIVER' | 'SYSTEM' | null
  rating?: number | null
  requestedAt?: string
  assignedAt?: string | null
  startedAt?: string | null
  finishedAt?: string | null
  cancelledAt?: string | null
  createdAt?: string
  updatedAt?: string
}

/** Categoría del backend para cada tipo de la UI. */
export const CATEGORY_FOR_TYPE: Record<RideType, BackendCategory> = {
  basic: 'STANDARD',
  comfort: 'EXECUTIVE',
  xl: 'EXECUTIVE',
  moto: 'MOTO',
}

const TYPE_FOR_CATEGORY: Record<BackendCategory, RideType> = {
  MOTO: 'moto',
  STANDARD: 'basic',
  EXECUTIVE: 'comfort',
}

const STATUS_FOR_TRIP: Record<BackendTripStatus, TripStatus> = {
  REQUESTED: 'searching',
  IN_PROGRESS: 'in_trip',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

/** Catálogo de tarifas USD del backend (spec 013). */
const FARE_CATALOG: Record<BackendCategory, { minima: number; perKm: number }> = {
  MOTO: { minima: 1.5, perKm: 0.45 },
  STANDARD: { minima: 2, perKm: 0.65 },
  EXECUTIVE: { minima: 3, perKm: 0.95 },
}

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

/** Ciudad usada para crear zonas y registrar usuarios nuevos. */
export function defaultCityId(): number {
  const configured = Number(import.meta.env.VITE_DEFAULT_CITY_ID ?? 1)
  return Number.isFinite(configured) && configured > 0 ? Math.trunc(configured) : 1
}

/** Coordenadas de zona: usa lat/lng reales si existen, fallback determinista. */
export function zoneCoords(zoneId: number, name: string, lat?: number | null, lng?: number | null): [number, number] {
  if (typeof lat === 'number' && typeof lng === 'number') return [lat, lng]
  const hash = hashString(`zone:${zoneId}:${name}`)
  const angle = ((hash % 360) * Math.PI) / 180
  const radius = 0.025 + ((hash >>> 8) % 55) / 1000
  return [
    +(CITY.center.lat + Math.sin(angle) * radius).toFixed(5),
    +(CITY.center.lng + Math.cos(angle) * radius).toFixed(5),
  ]
}

export function zoneToPlace(zone: ZonaItem): PlaceSuggestion {
  const [lat, lng] = zoneCoords(zone.id, zone.name, zone.lat, zone.lng)
  const city = zone.cityName ?? CITY.name
  return {
    id: `zone-${zone.id}`,
    zoneId: zone.id,
    name: zone.name,
    line1: `${zone.name}, ${city}`,
    lat,
    lng,
  }
}

/** Asigna a una dirección guardada la zona más cercana disponible. */
export function placeForAddress(
  address: Address,
  zones: PlaceSuggestion[],
): PlaceSuggestion | null {
  if (zones.length === 0) return null
  let best = zones[0]!
  let bestDistance = Number.POSITIVE_INFINITY
  for (const zone of zones) {
    const distance = haversineKm([address.lat, address.lng], [zone.lat, zone.lng])
    if (distance < bestDistance) {
      best = zone
      bestDistance = distance
    }
  }
  return {
    ...best,
    id: `saved-${address.id}`,
    name: address.label ?? address.line1,
    line1: address.line1,
  }
}

export async function fetchZones(cityId = defaultCityId()): Promise<ZonaItem[]> {
  const data = await execute<unknown>('viajes', 'LIST_ZONES', {
    cityId,
    isActive: true,
    pageSize: 100,
  })
  return listOf<ZonaItem>(data)
}

export type ZoneSeedResult = { created: number }

const DEMO_ZONE_NAMES = [
  'Bella Vista',
  'La Lago',
  'Cecilio Acosta',
  'Sambil',
  'Centro',
  'La Chinita',
]

/** Crea las zonas demo (solo `Superusuario`); el error se propaga a la UI. */
export async function bootstrapZones(cityId = defaultCityId()): Promise<ZoneSeedResult> {
  let created = 0
  for (const name of DEMO_ZONE_NAMES) {
    await execute('viajes', 'CREATE_ZONE', { cityId, name })
    created += 1
  }
  return { created }
}

const QUOTE_TYPES: { type: RideType; category: BackendCategory }[] = [
  { type: 'basic', category: 'STANDARD' },
  { type: 'comfort', category: 'EXECUTIVE' },
  { type: 'xl', category: 'EXECUTIVE' },
  { type: 'moto', category: 'MOTO' },
]

const routeBetween = (
  from: [number, number],
  to: [number, number],
): [number, number][] => [
  from,
  [(from[0] + to[0]) / 2 + 0.003, (from[1] + to[1]) / 2 - 0.002],
  to,
]

/**
 * Cotización local de referencia. El precio definitivo lo calcula el backend en
 * `REQUEST_TRIP`; aquí reproducimos su catálogo para mostrar la estimación.
 */
export function quoteTrips(origin: PlaceSuggestion, destination: PlaceSuggestion): RideQuote[] {
  const from: [number, number] = [origin.lat, origin.lng]
  const to: [number, number] = [destination.lat, destination.lng]
  const distanceKm = Math.max(0.5, round2(haversineKm(from, to)))
  const durationMin = estimateDurationMin(distanceKm)
  const routeCoords = routeBetween(from, to)

  return QUOTE_TYPES.map(({ type, category }) => {
    const fare = FARE_CATALOG[category]
    return {
      type,
      price: round2(fare.minima + fare.perKm * distanceKm),
      etaMin: type === 'moto' ? 2 : type === 'xl' ? 6 : type === 'comfort' ? 4 : 3,
      seats: seatsFor(type),
      distanceKm,
      durationMin,
      routeCoords,
    }
  })
}

function driverFor(driverId: string, position: [number, number]): Driver {
  const names = ['María G.', 'Carlos R.', 'Ana P.', 'Jesús M.', 'Leo V.']
  const vehicles = ['Toyota Corolla', 'Kia Rio', 'Hyundai Accent', 'Moto Yamaha']
  const colors = ['Cian neón', 'Negro', 'Rosa', 'Plata']
  const hash = hashString(`driver:${driverId}`)
  return {
    id: driverId,
    name: names[hash % names.length] ?? 'Conductor VICE',
    rating: +(4.6 + ((hash >>> 4) % 5) / 10).toFixed(1),
    plate: `VCE-${100 + (hash % 900)}`,
    vehicle: vehicles[(hash >>> 6) % vehicles.length] ?? 'Toyota Corolla',
    color: colors[(hash >>> 9) % colors.length] ?? 'Plata',
    photoUrl: '',
    lat: position[0],
    lng: position[1],
  }
}

function addressFromZone(zoneId: number, zoneName: string): Address {
  const [lat, lng] = zoneCoords(zoneId, zoneName)
  return {
    id: `zone-${zoneId}`,
    label: zoneName,
    line1: zoneName,
    lat,
    lng,
  }
}

export function tripItemToTrip(
  item: TripItem,
  zones: Map<number, PlaceSuggestion> = new Map(),
): Trip {
  const originZone = zones.get(item.originZoneId)
  const destZone = zones.get(item.destinationZoneId)
  const originBase = originZone ?? zoneToPlace({ id: item.originZoneId, name: item.originZone, cityId: defaultCityId(), isActive: true })
  const destinationBase = destZone ?? zoneToPlace({ id: item.destinationZoneId, name: item.destinationZone, cityId: defaultCityId(), isActive: true })
  const origin = {
    ...originBase,
    lat: item.origin?.lat ?? originBase.lat,
    lng: item.origin?.lng ?? originBase.lng,
    line1: item.origin?.address ?? originBase.line1,
    name: item.origin?.address ?? originBase.name,
  }
  const destination = {
    ...destinationBase,
    lat: item.destination?.lat ?? destinationBase.lat,
    lng: item.destination?.lng ?? destinationBase.lng,
    line1: item.destination?.address ?? destinationBase.line1,
    name: item.destination?.address ?? destinationBase.name,
  }

  const status =
    item.status === 'REQUESTED' && item.driverId ? 'driver_assigned' : STATUS_FOR_TRIP[item.status]
  const distanceKm = numberValue(item.distanceKm, 1)
  const routeCoords = routeBetween([origin.lat, origin.lng], [destination.lat, destination.lng])
  const price = numberValue(item.totalAmount)

  return {
    id: stringId(item.id, `trip-${item.requestedAt ?? Date.now()}`),
    origin: {
      id: origin.id ?? `zone-${item.originZoneId}`,
      label: item.originZone,
      line1: origin.line1 ?? item.originZone,
      lat: origin.lat,
      lng: origin.lng,
    },
    destination: {
      id: destination.id ?? `zone-${item.destinationZoneId}`,
      label: item.destinationZone,
      line1: destination.line1 ?? item.destinationZone,
      lat: destination.lat,
      lng: destination.lng,
    },
    type: TYPE_FOR_CATEGORY[item.category] ?? 'basic',
    price,
    distanceKm,
    durationMin: estimateDurationMin(distanceKm),
    status,
    ...(item.driverId ? { driver: driverFor(item.driverId, routeCoords[0]!) } : {}),
    routeCoords,
    createdAt: isoDate(item.requestedAt ?? item.createdAt ?? item.updatedAt),
    ...(item.cancelledBy ? { cancelledReason: item.cancelledBy } : {}),
  }
}

async function zoneMap(): Promise<Map<number, PlaceSuggestion>> {
  try {
    const zones = await fetchZones()
    return new Map(zones.map((zone) => [zone.id, zoneToPlace(zone)]))
  } catch {
    return new Map()
  }
}

export type GeoSuggestion = PlaceSuggestion & { source: 'zone' | 'geo' }

export async function searchPlaces(query: string, near?: [number, number]): Promise<PlaceSuggestion[]> {
  const q = query.trim()
  if (q.length < 3) return []
  const params = new URLSearchParams({ q, limit: '6' })
  if (near) { params.set('lat', String(near[0])); params.set('lon', String(near[1])) }
  // Bias to Maracaibo/Zulia
  params.set('bbox', '-72.5,9.5,-70.5,11.5')
  const res = await fetch(`https://photon.komoot.io/api/?${params.toString()}`)
  if (!res.ok) return []
  const data = await res.json() as { features?: Array<{ properties?: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }> }
  return (data.features ?? []).flatMap((f, idx) => {
    const coords = f.geometry?.coordinates
    if (!coords) return []
    const p = f.properties ?? {}
    const name = String(p.name ?? p.street ?? p.city ?? 'Ubicación')
    const parts = [p.name, p.street, p.housenumber, p.district, p.city, p.state].filter(Boolean).map(String)
    const line1 = parts.join(', ') || name
    return [{
      id: `geo-${idx}-${coords[0]}-${coords[1]}`,
      name,
      line1,
      lat: coords[1],
      lng: coords[0],
    }]
  })
}

export async function reverseGeocode(lat: number, lng: number): Promise<PlaceSuggestion | null> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lng), limit: '1' })
  const res = await fetch(`https://photon.komoot.io/reverse?${params.toString()}`)
  if (!res.ok) return null
  const data = await res.json() as { features?: Array<{ properties?: Record<string, unknown>; geometry?: { coordinates?: [number, number] } }> }
  const f = data.features?.[0]
  const coords = f?.geometry?.coordinates
  if (!f || !coords) return null
  const p = f.properties ?? {}
  const name = String(p.name ?? p.street ?? p.city ?? 'Mi ubicación')
  const parts = [p.name, p.street, p.housenumber, p.district, p.city, p.state].filter(Boolean).map(String)
  return { id: `geo-me-${lat}-${lng}`, name, line1: parts.join(', ') || name, lat: coords[1], lng: coords[0] }
}

/** Crea la solicitud real; `totalAmount` y estado provienen del servidor. */
export async function requestTrip(
  origin: PlaceSuggestion,
  destination: PlaceSuggestion,
  type: RideType,
  distanceKm: number,
): Promise<Trip> {
  const data = await execute<TripItem>('viajes', 'REQUEST_TRIP', {
    ...(origin.zoneId ? { origenZonaId: origin.zoneId } : {}),
    ...(destination.zoneId ? { destinoZonaId: destination.zoneId } : {}),
    origin: { lat: origin.lat, lng: origin.lng, address: origin.line1, label: origin.name, placeId: origin.id },
    destination: { lat: destination.lat, lng: destination.lng, address: destination.line1, label: destination.name, placeId: destination.id },
    categoria: CATEGORY_FOR_TYPE[type],
    moneda: 'USD',
    distanciaKm: Math.max(0.5, round2(distanceKm)),
  })
  const zones = new Map<number, PlaceSuggestion>()
  if (origin.zoneId) zones.set(origin.zoneId, origin)
  if (destination.zoneId) zones.set(destination.zoneId, destination)
  return tripItemToTrip(data, zones)
}

export async function fetchTrip(tripId: string): Promise<Trip> {
  const data = await execute<TripItem>('viajes', 'GET_TRIP', { tripId })
  return tripItemToTrip(data, await zoneMap())
}

export async function fetchTrips(): Promise<Trip[]> {
  const [data, zones] = await Promise.all([
    execute<unknown>('viajes', 'LIST_MY_TRIPS', { pageSize: 50 }),
    zoneMap(),
  ])
  return listOf<TripItem>(data).map((item) => tripItemToTrip(item, zones))
}

export async function cancelTrip(tripId: string): Promise<Trip> {
  const data = await execute<TripItem>('viajes', 'CANCEL_TRIP', { tripId })
  return tripItemToTrip(data, await zoneMap())
}

export async function rateTrip(tripId: string, rating: number): Promise<void> {
  await execute('viajes', 'RATE_TRIP', { tripId, rating })
}
