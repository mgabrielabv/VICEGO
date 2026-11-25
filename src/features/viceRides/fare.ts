import type { RideType } from './types'

const BASE: Record<RideType, number> = {
  basic: 2.2,
  comfort: 3.5,
  xl: 4.8,
  moto: 1.6,
}

const PER_KM: Record<RideType, number> = {
  basic: 0.9,
  comfort: 1.2,
  xl: 1.6,
  moto: 0.6,
}

const PER_MIN: Record<RideType, number> = {
  basic: 0.18,
  comfort: 0.25,
  xl: 0.3,
  moto: 0.12,
}

const SEATS: Record<RideType, number> = {
  basic: 4,
  comfort: 4,
  xl: 6,
  moto: 1,
}

export function haversineKm(a: [number, number], b: [number, number]) {
  const R = 6371
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLng = ((b[1] - a[1]) * Math.PI) / 180
  const la1 = (a[0] * Math.PI) / 180
  const la2 = (b[0] * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function estimateDurationMin(distanceKm: number) {
  const avgKmh = 28
  return Math.max(5, Math.round((distanceKm / avgKmh) * 60 + 4))
}

export function fareFor(type: RideType, distanceKm: number, durationMin: number) {
  const surge = 1
  const raw = (BASE[type] + PER_KM[type] * distanceKm + PER_MIN[type] * durationMin) * surge
  return +raw.toFixed(2)
}

export function seatsFor(type: RideType) {
  return SEATS[type]
}

export function etaFor(type: RideType) {
  return type === 'moto' ? 2 : type === 'xl' ? 6 : type === 'comfort' ? 4 : 3
}
