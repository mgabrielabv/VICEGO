import { useSessionStore } from '../stores/sessionStore'

export type Profile = { id: number; name: string }

export type AuthUser = {
  id: string
  email: string
  username: string
  name?: string
  firstName?: string
  lastName?: string
  profiles: Profile[]
}

export type AuthSession = {
  accessToken: string
  tokenType?: string
  expiresIn: number
  user: AuthUser
}

export type RegisterInput = {
  idCard: string
  firstName: string
  lastName: string
  email: string
  phone: string
  birthDate?: string
  cityId: number
  username: string
  password: string
}

export type CityOption = {
  id: number
  name: string
  stateId: number
  stateName: string
}

export type RegisterResult = {
  userId: string
  email: string
  username: string
  profiles: Profile[]
}

type Service = 'auth' | 'viajes' | 'delivery'

type ProblemBody = {
  status?: number
  code?: string
  detail?: string
  title?: string
}

/** Error normalizado de la API (incluye el `application/problem+json`). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status = 500, code = 'INTERNAL_ERROR') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

const apiUrl = (path: string) => `${API_BASE}${path}`

function authHeader(): Record<string, string> {
  const token = useSessionStore.getState().accessToken
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  let body: ProblemBody | null = null
  try {
    body = (await response.json()) as ProblemBody
  } catch {
    body = null
  }
  const detail = body?.detail ?? body?.title ?? `Error ${response.status}`
  return new ApiError(detail, response.status, body?.code ?? 'UNKNOWN')
}

async function rawRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  if (init.body !== undefined && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  for (const [key, value] of Object.entries(authHeader())) headers.set(key, value)
  return fetch(apiUrl(path), { ...init, headers, credentials: 'include' })
}

let refreshing: Promise<boolean> | null = null

/** Renueva el access token con la cookie HttpOnly del backend. */
export async function refreshSession(): Promise<boolean> {
  if (refreshing) return refreshing
  refreshing = (async () => {
    try {
      const response = await fetch(apiUrl('/api/auth/refresh'), {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) return false
      const body = (await response.json()) as { ok?: boolean; data?: AuthSession }
      if (!body.ok || !body.data?.accessToken) return false
      useSessionStore.getState().loginSession(body.data)
      return true
    } catch {
      return false
    }
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

type RequestOptions = { retry?: boolean }

/** Fetch autenticado con un único reintento tras refrescar el token. */
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  options: RequestOptions = {},
): Promise<T> {
  const response = await rawRequest(path, init)
  if (
    response.status === 401 &&
    options.retry !== false &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/register') &&
    !path.startsWith('/api/auth/refresh') &&
    !path.startsWith('/api/auth/logout')
  ) {
    if (await refreshSession()) return apiRequest<T>(path, init, { retry: false })
    useSessionStore.getState().logout()
  }
  if (!response.ok) throw await errorFromResponse(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

type Envelope<T> = { ok: boolean; data: T }

/** Ejecuta una `action` del contrato del backend a través del gateway. */
export async function execute<T>(
  service: Service,
  action: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  const body = await apiRequest<Envelope<T>>(`/api/${service}/execute`, {
    method: 'POST',
    body: JSON.stringify({ action, params }),
  })
  if (!body.ok) throw new ApiError('La operación no devolvió datos', 500, 'INVALID_RESPONSE')
  return body.data
}

export async function loginRequest(identifier: string, password: string): Promise<AuthSession> {
  const body = await apiRequest<Envelope<AuthSession>>(
    '/api/auth/login',
    { method: 'POST', body: JSON.stringify({ identifier, password }) },
    { retry: false },
  )
  if (!body.ok || !body.data?.accessToken) {
    throw new ApiError('Credenciales inválidas', 401, 'INVALID_CREDENTIALS')
  }
  return body.data
}

export async function registerRequest(input: RegisterInput): Promise<RegisterResult> {
  const body = await apiRequest<Envelope<RegisterResult>>(
    '/api/auth/register',
    { method: 'POST', body: JSON.stringify(input) },
    { retry: false },
  )
  if (!body.ok || !body.data?.userId) {
    throw new ApiError('No se pudo crear la cuenta', 500, 'INVALID_RESPONSE')
  }
  return body.data
}

export async function fetchCities(state = 'Zulia'): Promise<CityOption[]> {
  const body = await apiRequest<{ ok: boolean; data: CityOption[] }>(
    `/api/auth/cities?state=${encodeURIComponent(state)}`,
    { method: 'GET' },
    { retry: false },
  )
  if (!body.ok || !Array.isArray(body.data)) {
    throw new ApiError('No se pudo cargar el catálogo de ciudades', 500, 'INVALID_RESPONSE')
  }
  return body.data
}

export async function logoutRequest(): Promise<void> {
  try {
    await apiRequest<Envelope<unknown>>('/api/auth/logout', { method: 'POST' }, { retry: false })
  } catch {
    // El cierre local siempre debe completarse aunque el backend no responda.
  }
}

export async function activateMyProfile(profileId: number): Promise<Profile[]> {
  const data = await execute<{ profiles: Profile[] }>('auth', 'ACTIVATE_MY_PROFILE', {
    profileId,
  })
  const profiles = Array.isArray(data.profiles) ? data.profiles : []
  useSessionStore.getState().setProfiles(profiles)
  // La activación invalida los tokens: intentamos renovar de inmediato.
  await refreshSession()
  return profiles
}

/** Id del perfil `ClienteDelivery` en el seed estándar (orden de inserción). */
export function deliveryProfileId(): number {
  const configured = Number(import.meta.env.VITE_DELIVERY_PROFILE_ID ?? 2)
  return Number.isFinite(configured) && configured > 0 ? configured : 2
}

export function hasDeliveryProfile(profiles: Profile[] | undefined): boolean {
  return !!profiles?.some((profile) => profile.name === 'ClienteDelivery' || profile.name === 'Superusuario')
}

/** Ejecuta una operación de delivery y, ante un 403, intenta auto-asignar el perfil. */
export async function withDeliveryAccess<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 403) throw error
    try {
      await activateMyProfile(deliveryProfileId())
    } catch {
      throw error
    }
    return operation()
  }
}
