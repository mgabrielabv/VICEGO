import { useMutation, useQuery } from '@tanstack/react-query'
import { LocateFixed, MapPin, Navigation } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Badge, Button, Card, DualPrice, ErrorState, Input, Skeleton } from '../../../shared/ui'
import { RidesClockIcon, RidesShieldIcon } from '../../../shared/ui/icons'
import { CITY } from '../../../shared/lib/constants'
import { useAppStore } from '../../../shared/stores/appStore'
import { useSessionStore } from '../../../shared/stores/sessionStore'
import { useRidesStore } from '../../../features/viceRides/store'
import {
  bootstrapZones,
  fetchZones,
  placeForAddress,
  quoteTrips,
  requestTrip,
  reverseGeocode,
  searchPlaces,
  zoneToPlace,
} from '../../../shared/api/trips'
import type { PlaceSuggestion, RideQuote, RideType } from '../../../features/viceRides/types'
import { VehicleVisual } from './VehicleVisual'

function makePointIcon(color: string, size = 16) {
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:999px;background:${color};border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(23,21,34,0.28);box-sizing:border-box;"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function makeCarDotIcon() {
  return L.divIcon({
    className: '',
    html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#FFFFFF;box-shadow:0 4px 12px rgba(23,21,34,0.18);"><span style="display:block;width:10px;height:10px;border-radius:999px;background:#7C3AED;"></span></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })
}

function FitRoute({ route, center }: { route: [number, number][]; center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    if (route.length >= 2) {
      try {
        const bounds = L.latLngBounds(route.map(([lat, lng]) => L.latLng(lat, lng)))
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
      } catch {
        // ignore
      }
      return
    }
    map.setView(center, CITY.defaultZoom, { animate: true })
  }, [map, route, center])
  return null
}

function PlaceInput({
  label,
  placeholder,
  value,
  onSelect,
  indicator,
  zones,
}: {
  label: string
  placeholder: string
  value: string
  onSelect: (p: PlaceSuggestion) => void
  indicator: React.ReactNode
  zones: PlaceSuggestion[]
}) {
  const [q, setQ] = useState(value)
  const [focused, setFocused] = useState(false)
  const [remote, setRemote] = useState<PlaceSuggestion[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { setQ(value) }, [value])

  useEffect(() => {
    const needle = q.trim()
    if (needle.length < 3) { setRemote([]); return }
    let alive = true
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const results = await searchPlaces(needle)
        if (alive) setRemote(results)
      } finally {
        if (alive) setLoading(false)
      }
    }, 300)
    return () => { alive = false; clearTimeout(timer) }
  }, [q])

  const suggestions = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const zoneMatches = needle
      ? zones.filter((place) => `${place.name} ${place.line1}`.toLowerCase().includes(needle)).slice(0, 4)
      : zones.slice(0, 4)
    const seen = new Set(zoneMatches.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`))
    const geo = remote.filter((p) => {
      const k = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    }).slice(0, 5)
    return [...zoneMatches, ...geo].slice(0, 7)
  }, [q, zones, remote])

  return (
    <div className="relative">
      <Input
        aria-label={label}
        value={q}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 160)}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        leading={indicator}
        autoComplete="off"
        className="h-11 bg-app-elevated/80 text-sm"
      />
      {focused && (suggestions.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-[18px] bg-app-surface shadow-elevated">
          {loading && suggestions.length === 0 && (
            <div className="px-3.5 py-2.5 text-xs text-app-muted">Buscando lugares…</div>
          )}
          {suggestions.map((p) => (
            <button
              key={p.id}
              type="button"
              className="flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-app-elevated/70"
              onMouseDown={(e) => {
                e.preventDefault()
                setQ(p.name)
                setFocused(false)
                onSelect(p)
              }}
            >
              <MapPin size={15} className="mt-0.5 shrink-0 text-app-accent" aria-hidden="true" />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-app-text">{p.name}</div>
                <div className="truncate text-xs text-app-muted">{p.line1}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const rideMeta: Record<RideType, { name: string; desc: string }> = {
  basic: { name: 'ViceX', desc: 'Económico · Uso diario' },
  comfort: { name: 'Comfort', desc: 'Sedán amplio · Aire A/C' },
  xl: { name: 'Vice XL', desc: 'Hasta 6 pasajeros' },
  moto: { name: 'Vice Moto', desc: 'Ágil en tráfico urbano' },
}

export default function RidesHome() {
  const navigate = useNavigate()
  const saved = useRidesStore((s) => s.savedPlaces)
  const activeTrip = useRidesStore((s) => s.activeTrip)
  const upsertTrip = useRidesStore((s) => s.upsertTrip)
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)
  const canSeedZones = useSessionStore((s) =>
    s.user?.profiles.some((profile) => profile.name === 'Superusuario') ?? false,
  )

  const [origin, setOrigin] = useState<PlaceSuggestion | null>(null)
  const [destination, setDestination] = useState<PlaceSuggestion | null>(null)
  const [selectedType, setSelectedType] = useState<RideType>('basic')
  const [quotes, setQuotes] = useState<RideQuote[]>([])
  const mapSeedRef = useRef(0)

  const zonesQuery = useQuery({
    queryKey: ['zones'],
    queryFn: () => fetchZones(),
    retry: false,
  })

  const zones = useMemo(() => (zonesQuery.data ?? []).map(zoneToPlace), [zonesQuery.data])

  const seedZones = useMutation({
    mutationFn: () => bootstrapZones(),
    onSuccess: () => void zonesQuery.refetch(),
  })

  useEffect(() => {
    if (origin || zones.length === 0) return
    const preferred = saved[0] ? placeForAddress(saved[0], zones) : null
    setOrigin(preferred ?? zones[0] ?? null)
  }, [origin, saved, zones])

  const quickDestinations = useMemo(
    () => zones.filter((place) => place.zoneId !== origin?.zoneId).slice(0, 5),
    [origin?.zoneId, zones],
  )

  const quoteMutation = useMutation({
    mutationFn: async (destOverride?: PlaceSuggestion) => {
      const targetDest = destOverride ?? destination
      if (!origin || !targetDest) throw new Error('missing')
      return quoteTrips(origin, targetDest)
    },
    onSuccess: (nextQuotes) => {
      setQuotes(nextQuotes)
      mapSeedRef.current += 1
    },
  })

  const requestMutation = useMutation({
    mutationFn: async () => {
      const q = quotes.find((x) => x.type === selectedType)
      if (!origin || !destination || !q) throw new Error('missing')
      return requestTrip(origin, destination, q.type, q.distanceKm)
    },
    onSuccess: (trip) => {
      upsertTrip(trip)
      setLiveActivity({
        app: 'rides',
        message: 'Buscando conductor cercano…',
        to: `/rides/trip/${trip.id}`,
      })
      navigate(`/rides/trip/${trip.id}`)
    },
  })

  const selectDestination = (place: PlaceSuggestion) => {
    setDestination(place)
    if (origin) {
      quoteMutation.mutate(place)
    }
  }

  const [locating, setLocating] = useState(false)
  const useCurrentLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        const resolved = await reverseGeocode(lat, lng)
        setOrigin(resolved ?? {
          id: `geo-me-${lat}-${lng}`,
          name: 'Mi ubicación actual',
          line1: 'Ubicación GPS',
          lat, lng,
        })
      } finally {
        setLocating(false)
      }
    }, () => setLocating(false), { enableHighAccuracy: true, timeout: 10000 })
  }

  const route = useMemo(
    () => quotes.find((q) => q.type === selectedType)?.routeCoords ?? [],
    [quotes, selectedType],
  )
  const center = useMemo<[number, number]>(
    () => (origin ? [origin.lat, origin.lng] : [CITY.center.lat, CITY.center.lng]),
    [origin],
  )

  const nearbyDrivers = useMemo<[number, number][]>(
    () => [
      [center[0] + 0.007, center[1] - 0.008],
      [center[0] - 0.005, center[1] + 0.009],
      [center[0] + 0.004, center[1] + 0.005],
    ],
    [center],
  )

  const selectedQuote = quotes.find((q) => q.type === selectedType)

  return (
    <div className="relative lg:grid lg:grid-cols-[430px,1fr] lg:gap-6 lg:p-6 lg:min-h-[calc(100dvh-4.5rem)]">
      {/* Map canvas — full protagonist on mobile top & desktop right */}
      <div className="relative h-[44dvh] min-h-[300px] w-full overflow-hidden lg:order-2 lg:h-auto lg:min-h-[calc(100dvh-7.5rem)] lg:rounded-[28px] lg:shadow-elevated">
        <MapContainer
          center={center}
          zoom={CITY.defaultZoom}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom
          key={`rides-map-${mapSeedRef.current}`}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
          <FitRoute route={route} center={center} />
          {!route.length &&
            nearbyDrivers.map((pos, idx) => <Marker key={idx} position={pos} icon={makeCarDotIcon()} />)}
          {origin && <Marker position={[origin.lat, origin.lng]} icon={makePointIcon('#7C3AED', 16)} />}
          {destination && <Marker position={[destination.lat, destination.lng]} icon={makePointIcon('#E65AAE', 16)} />}
          {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#7C3AED', weight: 5, opacity: 0.9 }} />}
        </MapContainer>

        {/* Floating availability & GPS controls */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-[400] flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-chip bg-app-surface/95 px-3.5 py-2 text-xs font-medium text-app-text shadow-card backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-app-success animate-pulse" aria-hidden="true" />
            <span>{CITY.name} · 3 vehículos cerca</span>
          </div>
          <button
            type="button"
            onClick={useCurrentLocation}
            aria-label="Usar mi ubicación"
            disabled={locating}
            className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full bg-app-surface/95 text-app-accent shadow-card backdrop-blur-md transition-transform hover:scale-105 disabled:opacity-60"
          >
            <LocateFixed size={18} aria-hidden="true" className={locating ? 'animate-pulse' : ''} />
          </button>
        </div>
      </div>

      {/* Sleek Mobility Dock / Bottom Panel */}
      <div className="relative z-10 -mt-6 space-y-4 rounded-t-[28px] bg-app-bg px-4 pt-4 pb-8 lg:order-1 lg:mt-0 lg:rounded-none lg:bg-transparent lg:p-0">
        {activeTrip && (
          <Card className="flex items-center justify-between gap-3 bg-app-accent text-white p-4 shadow-accent">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">Viaje en curso</p>
              <p className="truncate text-sm font-semibold">
                {activeTrip.origin.line1} → {activeTrip.destination.line1}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="shrink-0 bg-white text-[#171522] hover:bg-white/90"
              onClick={() => navigate(`/rides/trip/${activeTrip.id}`)}
            >
              Ver viaje
            </Button>
          </Card>
        )}

        {zonesQuery.isError && (
          <ErrorState
            title="No pudimos cargar las zonas"
            message="ViceRides necesita las zonas activas de tu ciudad."
            onRetry={() => void zonesQuery.refetch()}
          />
        )}

        {!zonesQuery.isLoading && !zonesQuery.isError && zones.length === 0 && (
          <Card className="space-y-4 p-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg text-app-text">Sin zonas activas</h2>
              <p className="text-sm text-app-muted">
                Las zonas conectan tu origen y destino con el backend. Aún no hay ninguna creada.
              </p>
            </div>
            {canSeedZones ? (
              <Button loading={seedZones.isPending} onClick={() => seedZones.mutate()}>
                Crear zonas demo
              </Button>
            ) : (
              <p className="text-xs text-app-muted">
                Pide a un Superusuario que cree zonas para poder solicitar viajes.
              </p>
            )}
            {seedZones.isError && (
              <p className="text-sm text-app-danger">No se pudieron crear las zonas.</p>
            )}
          </Card>
        )}

        <Card className="space-y-4 p-5 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-app-accent">
                <Navigation size={12} aria-hidden="true" /> ViceRides Leonida
              </span>
              <h1 className="mt-1 font-display text-2xl text-app-text">¿A dónde vamos hoy?</h1>
            </div>
            <Badge tone="accent">24/7</Badge>
          </div>

          {/* Connected Origin -> Destination */}
          <div className="relative space-y-2.5 pl-6">
            <div className="absolute left-2 top-5 bottom-5 w-px bg-app-border-strong" aria-hidden="true" />
            <div className="relative">
              <span
                className="absolute -left-[21px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-app-accent bg-app-surface"
                aria-hidden="true"
              />
              <PlaceInput
                label="Origen"
                placeholder="Punto de recogida"
                value={origin?.name || ''}
                onSelect={setOrigin}
                zones={zones}
                indicator={<span className="text-xs font-semibold text-app-accent">DE</span>}
              />
            </div>
            <div className="relative">
              <span
                className="absolute -left-[21px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-[3px] bg-app-accent-2"
                aria-hidden="true"
              />
              <PlaceInput
                label="Destino"
                placeholder="Ingresa tu destino"
                value={destination?.name || ''}
                onSelect={selectDestination}
                zones={zones}
                indicator={<span className="text-xs font-semibold text-app-accent-2">A</span>}
              />
            </div>
          </div>

          {/* Quick destination chips */}
          {quickDestinations.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-app-muted">Destinos rápidos</p>
              <div className="flex flex-wrap gap-2">
                {quickDestinations.map((place) => {
                const isSelected = destination?.id === place.id
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => selectDestination(place)}
                    className={`inline-flex items-center gap-1.5 rounded-chip px-3 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-app-accent text-white shadow-sm'
                        : 'bg-app-elevated/90 text-app-text hover:bg-app-elevated'
                    }`}
                  >
                    <MapPin size={12} aria-hidden="true" />
                    {place.name}
                  </button>
                )
              })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Button
              className="flex-1"
              disabled={!origin || !destination || quoteMutation.isPending}
              onClick={() => quoteMutation.mutate(undefined)}
            >
              {quoteMutation.isPending ? 'Calculando ruta…' : 'Ver tarifas y vehículos'}
            </Button>
          </div>
        </Card>

        {quoteMutation.isError && (
          <ErrorState
            title="No se pudo cotizar el viaje"
            message="Revisa tu conexión o inténtalo de nuevo."
            onRetry={() => quoteMutation.mutate(undefined)}
          />
        )}

        {quoteMutation.isPending && (
          <Card className="space-y-3 p-5">
            <Skeleton className="h-4 w-36 rounded-input" />
            <Skeleton className="h-16 rounded-input" />
            <Skeleton className="h-16 rounded-input" />
          </Card>
        )}

        {quotes.length > 0 && !quoteMutation.isPending && (
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base text-app-text">Elige tu vehículo</h2>
              {selectedQuote && (
                <span className="text-xs font-medium text-app-muted">
                  {selectedQuote.distanceKm} km · ~{selectedQuote.durationMin} min
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {quotes.map((q) => {
                const active = selectedType === q.type
                const meta = rideMeta[q.type]
                return (
                  <button
                    key={q.type}
                    type="button"
                    onClick={() => setSelectedType(q.type)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[18px] p-3.5 text-left transition-all ${
                      active
                        ? 'bg-app-accent/10 ring-2 ring-app-accent'
                        : 'bg-app-elevated/60 hover:bg-app-elevated'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <VehicleVisual type={q.type} selected={active} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-app-text">{meta.name}</span>
                          <span className="text-xs text-app-muted">· {q.seats}</span>
                        </div>
                        <p className="truncate text-xs text-app-muted">{meta.desc}</p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-app-muted">
                          <span className="inline-flex items-center gap-1 text-app-success">
                            <span className="h-1.5 w-1.5 rounded-full bg-app-success" aria-hidden="true" />
                            Disponible
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <RidesClockIcon size={12} /> {q.etaMin} min
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <DualPrice value={q.price} className="text-base font-bold text-app-text" />
                    </div>
                  </button>
                )
              })}
            </div>

            {requestMutation.isError && (
              <ErrorState
                title="No se pudo solicitar el viaje"
                message="Inténtalo de nuevo en unos segundos."
                onRetry={() => requestMutation.mutate()}
              />
            )}

            <Button
              size="lg"
              className="w-full flex-wrap gap-x-1.5"
              onClick={() => requestMutation.mutate()}
              disabled={requestMutation.isPending}
              loading={requestMutation.isPending}
            >
              {selectedQuote ? (
                <>
                  <span>Pedir {rideMeta[selectedType].name} ·</span>
                  <DualPrice value={selectedQuote.price} inline secondaryClassName="text-white/80" />
                </>
              ) : 'Solicitar viaje'}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-app-muted">
              <RidesShieldIcon size={14} className="text-app-accent" />
              <span>Tarifa transparente antes de confirmar</span>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
