import { useMutation, useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, Card, ErrorState, Skeleton, SuccessBurst } from '../../../shared/ui'
import { RidesClockIcon, RidesDriverIcon, RidesFareIcon, RidesRouteIcon, RidesShieldIcon } from '../../../shared/ui/icons'
import { useReducedMotion } from '../../../shared/hooks/useReducedMotion'
import { formatMoney } from '../../../shared/lib/format'
import { useAppStore } from '../../../shared/stores/appStore'
import { useRidesStore } from '../../../features/viceRides/store'
import type { Trip } from '../../../features/viceRides/types'

const statusText: Record<string, string> = {
  searching: 'Buscando conductor',
  driver_assigned: 'Conductor asignado',
  arriving: 'Conductor en camino',
  in_trip: 'En viaje',
  completed: 'Viaje completado',
  cancelled: 'Viaje cancelado',
}

function makePointIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:14px;height:14px;border-radius:999px;background:${color};border:2px solid rgba(255,255,255,0.85);box-sizing:border-box;"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

function FitRoute({ route }: { route: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (route.length < 2) return
    try {
      const bounds = L.latLngBounds(route.map(([lat, lng]) => L.latLng(lat, lng)))
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 })
    } catch {
      // ignore
    }
  }, [map, route])
  return null
}

export default function RidesTrip() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const upsertTrip = useRidesStore((s) => s.upsertTrip)
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)
  const [rating, setRating] = useState(0)
  const [ratingSaved, setRatingSaved] = useState(false)
  const [contactNotice, setContactNotice] = useState('')

  const {
    data: trip,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['trip', id],
    queryFn: async () => {
      const res = await fetch(`/api/rides/${id}`)
      if (!res.ok) throw new Error('Error')
      return (await res.json()) as Trip
    },
    refetchInterval: 2000,
    enabled: !!id,
  })

  useEffect(() => {
    if (!trip) return
    upsertTrip(trip)
    if (trip.status === 'completed' || trip.status === 'cancelled') {
      if (useAppStore.getState().liveActivity?.app === 'rides') {
        setLiveActivity(null)
      }
      return
    }
    setLiveActivity({
      app: 'rides',
      message: statusText[trip.status] || 'Viaje activo',
      to: `/rides/trip/${trip.id}`,
    })
  }, [trip, upsertTrip, setLiveActivity])

  const cancel = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/rides/${id}/cancel`, { method: 'POST' })
      if (!res.ok) throw new Error('Error')
      return (await res.json()) as Trip
    },
    onSuccess: (t) => {
      upsertTrip(t)
      if (useAppStore.getState().liveActivity?.app === 'rides') {
        setLiveActivity(null)
      }
      navigate('/rides/history')
    },
  })

  const route = useMemo(() => trip?.routeCoords ?? [], [trip])

  if (isLoading && !trip) {
    return (
      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-12 w-60 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    )
  }

  if (isError || !trip) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto">
        <ErrorState
          title="No se pudo cargar el viaje"
          message="Inténtalo de nuevo en unos segundos."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  const current = trip
  const driverPos = current.driver ? ([current.driver.lat, current.driver.lng] as [number, number]) : route[0]
  const showContactNotice = (msg: string) => {
    setContactNotice(msg)
    window.setTimeout(() => setContactNotice(''), 2500)
  }

  return (
    <div className="p-4 md:p-6 grid lg:grid-cols-[400px,1fr] gap-4 lg:gap-6 min-h-[calc(100dvh-8rem)]">
      <div className="space-y-4">
        <Card className="p-5 md:p-6 space-y-4" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-card bg-app-accent/10 text-app-accent border border-app-accent/20">
                <RidesRouteIcon size={22} />
              </span>
              <div className="min-w-0 space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-app-muted">Estado del viaje</p>
                <h1 className="font-display text-2xl text-app-text leading-tight">{statusText[current.status] || current.status}</h1>
              </div>
            </div>
            <Badge tone={current.status === 'completed' ? 'success' : current.status === 'cancelled' ? 'danger' : 'accent'}>
              {current.type.toUpperCase()}
            </Badge>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-app-text">{current.origin.line1}</p>
            <p className="text-app-muted text-xs uppercase tracking-wide">Destino</p>
            <p className="text-app-text">{current.destination.line1}</p>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-app-muted border-t border-app-border pt-4">
            <span className="inline-flex items-center gap-1.5"><RidesFareIcon size={16} className="text-app-accent" />{formatMoney(current.price)}</span>
            <span className="inline-flex items-center gap-1.5"><RidesRouteIcon size={16} />{current.distanceKm} km</span>
            <span className="inline-flex items-center gap-1.5"><RidesClockIcon size={16} />{current.durationMin} min</span>
          </div>

          {current.status === 'searching' && (
            <div className="flex items-center gap-3 rounded-input border border-app-accent/30 bg-app-accent/10 px-4 py-3" role="status">
              <div className="relative grid h-8 w-8 shrink-0 place-items-center">
                {!reduced && (
                  <>
                    <motion.span
                      className="absolute inset-0 rounded-full border border-app-accent"
                      animate={{ scale: [0.6, 1.5], opacity: [0.8, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    />
                    <motion.span
                      className="absolute inset-0 rounded-full border border-app-accent"
                      animate={{ scale: [0.6, 1.5], opacity: [0.8, 0] }}
                      transition={{ duration: 1.6, delay: 0.7, repeat: Infinity, ease: 'easeOut' }}
                    />
                  </>
                )}
                <span className="h-2.5 w-2.5 rounded-full bg-app-accent" />
              </div>
              <p className="text-sm text-app-text">Buscando el mejor conductor cercano…</p>
            </div>
          )}

          {current.driver && (
            <div className="rounded-input border border-app-border bg-app-elevated/50 p-4 space-y-3">
              <div className="flex items-center gap-2 text-app-text font-medium">
                <RidesDriverIcon size={20} className="text-app-accent" />
                <span>{current.driver.name}</span>
                <span className="text-app-muted font-normal">· ★ {current.driver.rating}</span>
              </div>
              <div className="text-sm text-app-muted">{current.driver.vehicle} · {current.driver.color} · {current.driver.plate}</div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  size="sm"
                  variant="secondary"
                  title="No disponible en esta versión"
                  onClick={() => showContactNotice('Llamadas no disponibles en esta versión.')}
                >
                  Llamar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  title="No disponible en esta versión"
                  onClick={() => showContactNotice('Chat no disponible en esta versión.')}
                >
                  Chat
                </Button>
              </div>
              {contactNotice && (
                <p className="text-xs text-app-muted" role="status">{contactNotice}</p>
              )}
            </div>
          )}

          {current.status !== 'completed' && current.status !== 'cancelled' && (
            <>
              {cancel.isError && (
                <ErrorState
                  title="No se pudo cancelar"
                  message="Inténtalo de nuevo."
                  onRetry={() => cancel.mutate()}
                />
              )}
              <Button variant="ghost" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
                {cancel.isPending ? 'Cancelando…' : 'Cancelar viaje'}
              </Button>
            </>
          )}

          {current.status === 'completed' && !ratingSaved && (
            <div className="space-y-3 border-t border-app-border pt-4">
              <p className="text-sm text-app-muted">Califica tu viaje (registro local)</p>
              <div className="flex gap-2" role="group" aria-label="Calificación">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className={rating >= s ? 'text-app-accent' : 'text-app-muted hover:text-app-text transition-colors'}
                    aria-label={`${s} estrellas`}
                  >
                    <span className="text-xl leading-none" aria-hidden="true">{rating >= s ? '★' : '☆'}</span>
                  </button>
                ))}
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setRatingSaved(true)
                }}
                disabled={rating === 0}
              >
                Guardar calificación
              </Button>
            </div>
          )}

          {current.status === 'completed' && ratingSaved && (
            <div className="border-t border-app-border pt-4 space-y-3">
              <SuccessBurst open label="Calificación registrada localmente" />
              <Button size="sm" variant="secondary" onClick={() => navigate('/rides/history')}>
                Ver historial
              </Button>
            </div>
          )}
        </Card>

        <div className="flex items-center gap-2 text-xs text-app-muted px-1">
          <RidesShieldIcon size={16} className="text-app-accent" />
          <span>Tu seguridad es prioridad. Verifica datos del conductor antes de abordar.</span>
        </div>
      </div>

      <Card className="p-2 min-h-[420px] lg:min-h-0 overflow-hidden">
        <div className="h-full min-h-[420px] rounded-[calc(var(--radius-card)-4px)] overflow-hidden border border-app-border bg-app-elevated">
          {route.length > 1 && route[0] ? (
            <MapContainer
              center={route[0]}
              zoom={14}
              style={{ height: '100%', minHeight: 420, width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
              <FitRoute route={route} />
              <Polyline positions={route} pathOptions={{ color: '#A855F7', weight: 4, opacity: 0.9 }} />
              <Marker position={route[0]} icon={makePointIcon('#A855F7')} />
              {route[route.length - 1] && <Marker position={route[route.length - 1]!} icon={makePointIcon('#E65AAE')} />}
              {driverPos && <Marker position={driverPos} icon={makePointIcon('#2DD4A7')} />}
            </MapContainer>
          ) : (
            <div className="h-[420px] flex items-center justify-center text-app-muted text-sm">Mapa no disponible</div>
          )}
        </div>
      </Card>
    </div>
  )
}