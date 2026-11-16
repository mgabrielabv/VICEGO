import { useMutation, useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { MessageCircle, Phone, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { useRidesStore } from '../../../features/viceRides/store'
import type { Trip } from '../../../features/viceRides/types'

const statusText: Record<string, string> = {
  searching: 'Buscando conductor…',
  driver_assigned: 'Conductor asignado',
  arriving: 'Conductor en camino',
  in_trip: 'En viaje',
  completed: 'Viaje completado',
  cancelled: 'Viaje cancelado',
}

const icon = (color: string) => L.divIcon({ className: '', html: `<div style="width:14px;height:14px;border-radius:999px;background:${color};box-shadow:0 0 12px ${color}"></div>` })

export default function RidesTrip() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const upsertTrip = useRidesStore((s) => s.upsertTrip)
  const [rating, setRating] = useState(0)

  const { data: trip } = useQuery({
    queryKey: ['trip', id],
    queryFn: async () => (await (await fetch(`/api/rides/${id}`)).json()) as Trip,
    refetchInterval: 2000,
    enabled: !!id,
  })

  const cancel = useMutation({
    mutationFn: async () => (await (await fetch(`/api/rides/${id}/cancel`, { method: 'POST' })).json()) as Trip,
    onSuccess: (t) => { upsertTrip(t); navigate('/rides/history') },
  })

  const route = useMemo(() => trip?.routeCoords ?? [], [trip])
  const current = trip
  if (current) upsertTrip(current)

  if (!current) return <div className="p-4 md:p-8"><Card className="p-6">Cargando viaje…</Card></div>

  const driverPos = current.driver ? [current.driver.lat, current.driver.lng] as [number, number] : route[0]

  return (
    <div className="p-4 md:p-6 grid lg:grid-cols-[360px,1fr] gap-4">
      <div className="space-y-4">
        <Card className="p-4 space-y-3" aria-live="polite">
          <h1 className="font-display text-xl text-vice-cyan">{statusText[current.status] || current.status}</h1>
          <div className="text-sm text-vice-muted">{current.origin.line1} → {current.destination.line1}</div>
          <div className="text-sm">Precio: <span className="font-semibold text-vice-text">{formatMoney(current.price)}</span> · {current.distanceKm} km · {current.durationMin} min</div>
          {current.status === 'searching' && <div className="text-vice-cyan animate-pulse">Buscando el mejor conductor cercano…</div>}
          {current.driver && (
            <div className="glass rounded-card p-3 border border-white/10 space-y-2">
              <div className="font-semibold text-vice-text">{current.driver.name} · ★ {current.driver.rating}</div>
              <div className="text-sm text-vice-muted">{current.driver.vehicle} · {current.driver.color} · {current.driver.plate}</div>
              <div className="flex gap-2"><Button size="sm" variant="secondary"><Phone size={14} /> Llamar</Button><Button size="sm" variant="ghost"><MessageCircle size={14} /> Chat</Button></div>
            </div>
          )}
          {current.status !== 'completed' && current.status !== 'cancelled' && <Button variant="ghost" onClick={() => cancel.mutate()} disabled={cancel.isPending}>Cancelar viaje</Button>}
          {current.status === 'completed' && (
            <div className="space-y-2">
              <div className="text-sm text-vice-muted">Califica tu viaje</div>
              <div className="flex gap-2">{[1,2,3,4,5].map((s) => <button key={s} type="button" onClick={() => setRating(s)} className={rating>=s?'text-vice-yellow':'text-vice-muted'} aria-label={`${s} estrellas`}><Star fill={rating>=s?'currentColor':'none'} /></button>)}</div>
              <Button size="sm" onClick={() => navigate('/rides/history')}>Finalizar</Button>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-2 min-h-[420px] overflow-hidden">
        {route.length > 1 && route[0] ? (
          <MapContainer center={route[0]} zoom={14} style={{ height: '100%', minHeight: 420, width: '100%', borderRadius: 16, filter: 'invert(0.9) hue-rotate(180deg) saturate(0.7) brightness(0.9)' }} scrollWheelZoom={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
            <Polyline positions={route} pathOptions={{ color: '#00E5FF', weight: 4 }} />
            <Marker position={route[0]} icon={icon('#00E5FF')} />
            {route[route.length - 1] && <Marker position={route[route.length - 1]!} icon={icon('#FF2E93')} />}
            {driverPos && <Marker position={driverPos} icon={icon('#2BFFB0')} />}
          </MapContainer>
        ) : <div className="h-[420px] flex items-center justify-center text-vice-muted">Mapa no disponible</div>}
      </Card>
    </div>
  )
}
