export type BcvRate = {
  /** Bolívares per US dollar according to the BCV reference rate. */
  usd: number
  /** ISO date reported by the API for the rate. */
  updatedAt: string | null
  /** Local timestamp (ms) of the successful fetch, used for cache freshness. */
  fetchedAt: number
}

const ENDPOINT = 'https://ve.dolarapi.com/v1/dolares/oficial'
const STORAGE_KEY = 'vice-bcv-rate'
const MAX_CACHE_MS = 6 * 60 * 60 * 1000

type ApiResponse = {
  promedio?: number | string | null
  fechaActualizacion?: string | null
}

function isValidRate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Returns the last successfully fetched rate while it is still reasonably fresh. */
export function readCachedBcvRate(): BcvRate | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<BcvRate> | null
    if (!parsed || !isValidRate(parsed.usd)) return null
    if (Date.now() - (parsed.fetchedAt ?? 0) > MAX_CACHE_MS) return null
    return {
      usd: parsed.usd,
      updatedAt: parsed.updatedAt ?? null,
      fetchedAt: parsed.fetchedAt ?? 0,
    }
  } catch {
    return null
  }
}

export async function fetchBcvRate(): Promise<BcvRate> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('No se pudo consultar la tasa BCV')

  const data = (await res.json()) as ApiResponse
  const usd = Number(data.promedio)
  if (!isValidRate(usd)) throw new Error('La tasa BCV recibida no es válida')

  const rate: BcvRate = {
    usd,
    updatedAt: data.fechaActualizacion ?? null,
    fetchedAt: Date.now(),
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rate))
  } catch {
    // Storage can be unavailable (private mode); the in-memory query cache still works.
  }

  return rate
}

const bsFormatter = new Intl.NumberFormat('es-VE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formats a USD amount converted to bolívares at the given BCV rate. */
export function formatBs(usd: number, rate: number) {
  return `Bs ${bsFormatter.format(usd * rate)}`
}

/** Formats the BCV rate itself, e.g. 930,00. */
export function formatRate(rate: number) {
  return bsFormatter.format(rate)
}
