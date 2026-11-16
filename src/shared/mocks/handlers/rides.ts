import { http, HttpResponse, delay } from 'msw'
import { CITY } from '../../lib/constants'
import { estimateDurationMin, fareFor, haversineKm, seatsFor } from '../../../features/viceRides/fare'
import type { Driver, PlaceSuggestion, RideQuote, RideType, Trip, TripStatus } from '../../../features/viceRides/types'

const places: PlaceSuggestion[] = [
  { id: 'p1', name: 'Vereda del Lago', line1: 'Av. 2 El Milagro, Maracaibo', lat: 10.6505, lng: -71.6042 },
  { id: 'p2', name: 'Basílica de Chiquinquirá', line1: 'Calle 96, Maracaibo', lat: 10.6429, lng: -71.6137 },
  { id: 'p3', name: 'Sambil Maracaibo', line1: 'Av. Guajira, Maracaibo', lat: 10.6712, lng: -71.6273 },
  { id: 'p4', name: 'Aeropuerto La Chinita', line1: 'Av. Don Manuel Belloso, Maracaibo', lat: 10.5582, lng: -71.7279 },
  { id: 'p5', name: 'Paseo del Lago', line1: 'Av. El Milagro, Maracaibo', lat: 10.6558, lng: -71.6031 },
  { id: 'p6', name: 'Plaza Bolívar', line1: 'Centro, Maracaibo', lat: 10.6419, lng: -71.6125 },
]

const drivers: Driver[] = [
  { id: 'd1', name: 'María G.', rating: 4.9, plate: 'VCE-204', vehicle: 'Toyota Corolla', color: 'Cian neón', photoUrl: '', lat: CITY.center.lat + 0.01, lng: CITY.center.lng - 0.01 },
  { id: 'd2', name: 'Carlos R.', rating: 4.8, plate: 'VCE-318', vehicle: 'Kia Rio', color: 'Negro', photoUrl: '', lat: CITY.center.lat - 0.008, lng: CITY.center.lng + 0.012 },
  { id: 'd3', name: 'Ana P.', rating: 5.0, plate: 'VCE-777', vehicle: 'Moto Yamaha', color: 'Rosa', photoUrl: '', lat: CITY.center.lat + 0.006, lng: CITY.center.lng + 0.004 },
]

const trips = new Map<string, Trip>()

function makeRoute(a: [number, number], b: [number, number]): [number, number][] {
  return [a, [(a[0] + b[0]) / 2 + 0.004, (a[1] + b[1]) / 2 - 0.003], b]
}

function progressTrip(id: string) {
  const seq: TripStatus[] = ['searching', 'driver_assigned', 'arriving', 'in_trip', 'completed']
  let idx = 0
  const tick = () => {
    const t = trips.get(id)
    if (!t || t.status === 'cancelled' || t.status === 'completed') return
    idx += 1
    const next = seq[idx]
    if (!next) return
    t.status = next
    if (next === 'driver_assigned' || next === 'arriving' || next === 'in_trip') {
      t.driver = drivers[idx % drivers.length]
    }
    trips.set(id, { ...t })
    if (next !== 'completed') setTimeout(tick, next === 'in_trip' ? 12000 : 5000)
  }
  setTimeout(tick, 4000)
}

export const ridesHandlers = [
  http.get('/api/places', async ({ request }) => {
    await delay(250)
    const url = new URL(request.url)
    const q = (url.searchParams.get('q') || '').toLowerCase()
    const items = places.filter((p) => !q || `${p.name} ${p.line1}`.toLowerCase().includes(q))
    return HttpResponse.json({ items })
  }),

  http.post('/api/rides/quote', async ({ request }) => {
    await delay(350)
    const body = (await request.json()) as { origin: { lat: number; lng: number }; destination: { lat: number; lng: number } }
    const a: [number, number] = [body.origin.lat, body.origin.lng]
    const b: [number, number] = [body.destination.lat, body.destination.lng]
    const distanceKm = Math.max(1, +haversineKm(a, b).toFixed(2))
    const durationMin = estimateDurationMin(distanceKm)
    const routeCoords = makeRoute(a, b)
    const types: RideType[] = ['basic', 'comfort', 'xl', 'moto']
    const quotes: RideQuote[] = types.map((type) => ({
      type,
      price: fareFor(type, distanceKm, durationMin),
      etaMin: Math.max(2, Math.round(durationMin / 6)),
      seats: seatsFor(type),
      distanceKm,
      durationMin,
      routeCoords,
    }))
    return HttpResponse.json({ quotes })
  }),

  http.post('/api/rides', async ({ request }) => {
    await delay(400)
    const body = (await request.json()) as { origin: Trip['origin']; destination: Trip['destination']; type: RideType; price: number; distanceKm: number; durationMin: number; routeCoords: [number, number][] }
    const id = `t-${Date.now()}`
    const trip: Trip = {
      id,
      origin: body.origin,
      destination: body.destination,
      type: body.type,
      price: body.price,
      distanceKm: body.distanceKm,
      durationMin: body.durationMin,
      status: 'searching',
      routeCoords: body.routeCoords,
      createdAt: new Date().toISOString(),
    }
    trips.set(id, trip)
    progressTrip(id)
    return HttpResponse.json(trip)
  }),

  http.get('/api/rides/:id', async ({ params }) => {
    await delay(200)
    const t = trips.get(params.id as string)
    if (!t) return HttpResponse.json({ message: 'No encontrado' }, { status: 404 })
    return HttpResponse.json(t)
  }),

  http.post('/api/rides/:id/cancel', async ({ params }) => {
    await delay(250)
    const t = trips.get(params.id as string)
    if (!t) return HttpResponse.json({ message: 'No encontrado' }, { status: 404 })
    t.status = 'cancelled'
    t.cancelledReason = 'Cancelado por el usuario'
    trips.set(params.id as string, { ...t })
    return HttpResponse.json(t)
  }),

  http.get('/api/rides/history', async () => {
    await delay(250)
    return HttpResponse.json({ items: Array.from(trips.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) })
  }),
]
