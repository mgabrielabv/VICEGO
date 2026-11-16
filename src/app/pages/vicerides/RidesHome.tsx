import { useMutation, useQuery } from '@tanstack/react-query'
import { Car, Navigation } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import { Button, Card, Chip, Skeleton } from '../../../shared/ui'
import { CITY } from '../../../shared/lib/constants'
import { formatMoney } from '../../../shared/lib/format'
import { useRidesStore } from '../../../features/viceRides/store'
import type { PlaceSuggestion, RideQuote, RideType } from '../../../features/viceRides/types'

const icon = (color: string) => L.divIcon({ className: '', html: `<div style="width:14px;height:14px;border-radius:999px;background:${color};box-shadow:0 0 12px ${color}"></div>` })

function PlaceInput({ label, value, onSelect }: { label: string; value: string; onSelect: (p: PlaceSuggestion) => void }) {
  const [q, setQ] = useState(value)
  const [debounced, setDebounced] = useState('')
  useEffect(() => { setQ(value) }, [value])
  useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t) }, [q])
  const { data } = useQuery({ queryKey: ['places', debounced], queryFn: async () => (await (await fetch(`/api/places?q=${encodeURIComponent(debounced)}`)).json()) as { items: PlaceSuggestion[] }, enabled: debounced.length > 1 })
  return (
    <div className="space-y-1">
      <label className="text-xs text-vice-muted">{label}</label>
      <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder={label} />
      {debounced.length > 1 && (data?.items?.length ?? 0) > 0 && (
        <div className="glass rounded-input border border-white/10 overflow-hidden">
          {data!.items.slice(0, 5).map((p) => (
            <button key={p.id} type="button" className="w-full text-left px-3 py-2 hover:bg-white/5" onClick={() => { setQ(p.name); onSelect(p) }}>
              <div className="text-sm text-vice-text">{p.name}</div>
              <div className="text-xs text-vice-muted">{p.line1}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const rideTypes: { type: RideType; label: string }[] = [
  { type: 'basic', label: 'Básico' },
  { type: 'comfort', label: 'Comfort' },
  { type: 'xl', label: 'XL' },
  { type: 'moto', label: 'Moto' },
]

export default function RidesHome() {
  const navigate = useNavigate()
  const saved = useRidesStore((s) => s.savedPlaces)
  const upsertTrip = useRidesStore((s) => s.upsertTrip)
  const [origin, setOrigin] = useState<PlaceSuggestion | null>(null)
  const [destination, setDestination] = useState<PlaceSuggestion | null>(null)
  const [selectedType, setSelectedType] = useState<RideType>('basic')
  const [quotes, setQuotes] = useState<RideQuote[]>([])

  useEffect(() => {
    if (!origin && saved[0]) setOrigin({ id: saved[0].id, name: saved[0].label || 'Guardado', line1: saved[0].line1, lat: saved[0].lat, lng: saved[0].lng })
  }, [origin, saved])

  const quoteMutation = useMutation({
    mutationFn: async () => {
      if (!origin || !destination) throw new Error('missing')
      const res = await fetch('/api/rides/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origin: { lat: origin.lat, lng: origin.lng }, destination: { lat: destination.lat, lng: destination.lng } }) })
      return (await res.json()) as { quotes: RideQuote[] }
    },
    onSuccess: (d) => setQuotes(d.quotes),
  })

  const requestMutation = useMutation({
    mutationFn: async () => {
      const q = quotes.find((x) => x.type === selectedType)
      if (!origin || !destination || !q) throw new Error('missing')
      const res = await fetch('/api/rides', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origin, destination, type: q.type, price: q.price, distanceKm: q.distanceKm, durationMin: q.durationMin, routeCoords: q.routeCoords }) })
      return (await res.json())
    },
    onSuccess: (trip) => {
      upsertTrip(trip)
      navigate(`/rides/trip/${trip.id}`)
    },
  })

  const route = useMemo(() => quotes.find((q) => q.type === selectedType)?.routeCoords ?? [], [quotes, selectedType])
  const center = origin ? [origin.lat, origin.lng] as [number, number] : [CITY.center.lat, CITY.center.lng] as [number, number]

  return (
    <div className="p-4 md:p-6 grid lg:grid-cols-[360px,1fr] gap-4 h-full">
      <div className="space-y-4">
        <Card className="p-4 space-y-3">
          <h1 className="font-display text-xl text-vice-cyan">Pide tu viaje</h1>
          <PlaceInput label="Origen" value={origin?.name || ''} onSelect={setOrigin} />
          <PlaceInput label="Destino" value={destination?.name || ''} onSelect={setDestination} />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigator.geolocation?.getCurrentPosition((p) => setOrigin({ id: 'me', name: 'Mi ubicación', line1: 'Ubicación actual', lat: p.coords.latitude, lng: p.coords.longitude }))}><Navigation size={14} /> Ubicación</Button>
            <Button size="sm" disabled={!origin || !destination || quoteMutation.isPending} onClick={() => quoteMutation.mutate()}>Cotizar</Button>
          </div>
        </Card>

        {quoteMutation.isPending && <Skeleton className="h-40 rounded-card" />}
        {quotes.length > 0 && (
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap gap-2">{rideTypes.map((r) => <Chip key={r.type} selected={selectedType === r.type} onClick={() => setSelectedType(r.type)}>{r.label}</Chip>)}</div>
            {quotes.map((q) => (
              <button key={q.type} type="button" onClick={() => setSelectedType(q.type)} className={`w-full text-left p-3 rounded-input border flex items-center justify-between ${selectedType === q.type ? 'border-vice-cyan bg-vice-cyan/10' : 'border-white/10 glass'}`}>
                <div className="flex items-center gap-2"><Car size={16} className="text-vice-cyan" /><div><div className="text-vice-text capitalize">{q.type}</div><div className="text-xs text-vice-muted">{q.seats} asientos · {q.etaMin} min · {q.distanceKm} km</div></div></div>
                <div className="font-semibold text-vice-text">{formatMoney(q.price)}</div>
              </button>
            ))}
            <Button className="w-full" onClick={() => requestMutation.mutate()} disabled={requestMutation.isPending}>Solicitar viaje</Button>
          </Card>
        )}
      </div>

      <Card className="p-2 min-h-[420px] overflow-hidden">
        <MapContainer center={center} zoom={CITY.defaultZoom} style={{ height: '100%', minHeight: 420, width: '100%', borderRadius: 16, filter: 'invert(0.9) hue-rotate(180deg) saturate(0.7) brightness(0.9)' }} scrollWheelZoom>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
          {origin && <Marker position={[origin.lat, origin.lng]} icon={icon('#00E5FF')} />}
          {destination && <Marker position={[destination.lat, destination.lng]} icon={icon('#FF2E93')} />}
          {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#00E5FF', weight: 4 }} />}
        </MapContainer>
      </Card>
    </div>
  )
}
