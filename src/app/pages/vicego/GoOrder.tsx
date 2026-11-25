import { useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { Check, Phone, MessageCircle, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { useParams } from 'react-router-dom'
import { Button, Card, Chip } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import type { Order, OrderStatus } from '../../../features/vicego/types'

const statusLabels: Record<OrderStatus, string> = {
  placed: 'Pedido realizado',
  preparing: 'Preparando',
  on_the_way: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const orderSteps: OrderStatus[] = ['placed', 'preparing', 'on_the_way', 'delivered']

const icon = (color: string) =>
  L.divIcon({ className: '', html: `<div style="width:14px;height:14px;border-radius:999px;background:${color};box-shadow:0 0 12px ${color}"></div>` })

export default function GoOrder() {
  const { id = '' } = useParams()
  const { data: order } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await (await fetch(`/api/orders/${id}`)).json()) as Order,
    refetchInterval: 2000,
    enabled: !!id,
  })
  const [progress, setProgress] = useState(0)
  const [rating, setRating] = useState(0)

  const route = useMemo(() => order?.route ?? [], [order])
  const courierPos = useMemo(() => {
    if (!route.length) return null
    if (order?.status === 'delivered') return route[route.length - 1]
    if (order?.status !== 'on_the_way') return route[0]
    const idx = Math.min(route.length - 1, Math.floor(progress * (route.length - 1)))
    return route[idx]
  }, [order?.status, progress, route])

  useEffect(() => {
    if (order?.status !== 'on_the_way') return
    const t = setInterval(() => setProgress((p) => (p >= 1 ? 1 : +(p + 0.05).toFixed(2))), 1000)
    return () => clearInterval(t)
  }, [order?.status])

  if (!order) return <div className="p-4 md:p-8 max-w-4xl mx-auto"><Card className="p-6">Cargando pedido…</Card></div>

  const currentIdx = orderSteps.indexOf(order.status)

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-4">
      <h1 className="font-display text-2xl text-vice-text">Seguimiento del pedido</h1>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-4">
          <div className="space-y-3" aria-live="polite">
            {orderSteps.map((s, i) => {
              const done = i <= currentIdx
              const active = i === currentIdx
              return (
                <div key={s} className="flex gap-3 items-start">
                  <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center border ${done ? 'bg-vice-success/20 border-vice-success text-vice-success' : 'border-white/20 text-vice-muted'}`}>{done ? <Check size={14} /> : i + 1}</div>
                  <div>
                    <div className={`font-medium ${active ? 'text-vice-text' : 'text-vice-muted'}`}>{statusLabels[s]}</div>
                    {active && <div className="text-xs text-vice-muted">Actualizado en tiempo real</div>}
                  </div>
                </div>
              )
            })}
          </div>

          {order.courier && order.status !== 'placed' && (
            <div className="glass rounded-card p-3 border border-white/10 space-y-2">
              <div className="font-semibold text-vice-text">Repartidor: {order.courier.name}</div>
              <div className="text-sm text-vice-muted">{order.courier.vehicle} · ★ {order.courier.rating}</div>
              <div className="flex gap-2"><Button size="sm" variant="secondary"><Phone size={14} /> Llamar</Button><Button size="sm" variant="ghost"><MessageCircle size={14} /> Chat</Button></div>
            </div>
          )}

          <div className="text-sm text-vice-muted">Total: <span className="text-vice-text font-semibold">{formatMoney(order.total)}</span> · {order.address}</div>
        </Card>

        <Card className="p-2 overflow-hidden min-h-[320px]">
          {route.length > 1 && route[0] && route[route.length - 1] ? (
            <MapContainer center={route[0]} zoom={14} style={{ height: 360, width: '100%', borderRadius: 16, filter: 'invert(0.9) hue-rotate(180deg) saturate(0.7) brightness(0.9)' }} scrollWheelZoom={false}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              <Polyline positions={route} pathOptions={{ color: '#00E5FF', weight: 4 }} />
              <Marker position={route[0]} icon={icon('#FF8A3D')} />
              <Marker position={route[route.length - 1]!} icon={icon('#FF2E93')} />
              {courierPos && <Marker position={courierPos} icon={icon('#2BFFB0')} />}
            </MapContainer>
          ) : <div className="h-[360px] flex items-center justify-center text-vice-muted">Mapa no disponible</div>}
          <div className="p-3 text-sm text-vice-muted" aria-live="polite">
            {order.status === 'on_the_way' ? `ETA aproximado: ${Math.max(1, Math.round((1 - progress) * 12))} min` : order.status === 'delivered' ? 'Tu pedido ha llegado.' : 'Estamos preparando tu pedido.'}
          </div>
        </Card>
      </div>

      {order.status === 'delivered' && (
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-lg text-vice-text">Califica tu experiencia</h2>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRating(s)} aria-label={`${s} estrellas`} className={rating >= s ? 'text-vice-yellow' : 'text-vice-muted'}>
                <Star fill={rating >= s ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 items-center"><span className="text-sm text-vice-muted">Propina posterior:</span>{[0, 1, 2, 3].map((v) => <Chip key={v} onClick={() => {}}>${v}</Chip>)}</div>
          <Button variant="secondary">Enviar calificación</Button>
        </Card>
      )}
    </div>
  )
}
