/**
 * Helpers para normalizar los documentos que llegan del backend.
 *
 * El backend habla snake_case para MongoDB (delivery) y camelCase para el
 * dominio de viajes. Los `Decimal128` se serializan como cadenas, pero un
 * `ObjectId`/`Date` puede viajar como objeto a través de gRPC Struct, así que
 * aquí toleramos todas esas representaciones.
 */

export type BackendList<T> = T[] | { items?: T[] } | null | undefined

/** Devuelve una lista tanto si el backend responde `[...]` como `{ items: [...] }`. */
export function listOf<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (value !== null && typeof value === 'object') {
    const items = (value as { items?: unknown }).items
    if (Array.isArray(items)) return items as T[]
  }
  return []
}

/** Identificador estable a partir de `string`, número, ObjectId o `{ $oid }`. */
export function stringId(value: unknown, fallback: string): string {
  if (typeof value === 'string' && value.length > 0) return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    for (const key of ['$oid', 'oid', 'id', '_id', 'hex']) {
      const candidate = record[key]
      if (typeof candidate === 'string' && candidate.length > 0) return candidate
      if (typeof candidate === 'number' && Number.isFinite(candidate)) return String(candidate)
    }
    const toHex = (value as { toHexString?: unknown }).toHexString
    if (typeof toHex === 'function') {
      try {
        const hex = (toHex as () => unknown).call(value)
        if (typeof hex === 'string' && hex.length > 0) return hex
      } catch {
        // ObjectId inválido: usamos el fallback.
      }
    }
  }
  return fallback
}

/** Número a partir de `number`, cadena decimal o envoltorio de Mongo. */
export function numberValue(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : fallback
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    for (const key of ['$numberDecimal', '$numberDouble', '$numberLong', '$numberInt']) {
      if (typeof record[key] === 'string') return numberValue(record[key], fallback)
    }
    const toNumber = (value as { toNumber?: unknown }).toNumber
    if (typeof toNumber === 'function') {
      try {
        const parsed = (toNumber as () => unknown).call(value)
        if (typeof parsed === 'number' && Number.isFinite(parsed)) return parsed
      } catch {
        // ignoramos envoltorios no numéricos
      }
    }
  }
  return fallback
}

/** Fecha ISO a partir de `Date`, cadena o `{ $date }`; nunca lanza. */
export function isoDate(value: unknown, fallback = new Date().toISOString()): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString()
  if (typeof value === 'string' && value.length > 0) {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString()
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (record.$date !== undefined) return isoDate(record.$date, fallback)
  }
  return fallback
}

/** Importe de dinero con exactamente dos decimales (contrato del backend). */
export function moneyString(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0
  return safe.toFixed(2)
}

/** Hash determinista y estable para derivar datos de presentación. */
export function hashString(input: string): number {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** Código único para pedidos y operaciones idempotentes. */
export function uniqueCode(prefix = 'VICE'): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${random}`
}
