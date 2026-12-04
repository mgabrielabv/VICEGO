import { useMutation, useQuery } from '@tanstack/react-query'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import { useParams } from 'react-router-dom'
import { Badge, Button, Card, Chip, DualPrice, ErrorState, Sheet, Skeleton } from '../../../shared/ui'
import { ToastViewport, type ToastItem } from '../../../shared/ui/Toast'
import { GoCourierIcon, GoMotorbikeIcon, GoTrackingIcon } from '../../../shared/ui/icons'
import { cancelOrder, fetchOrder, rateOrder } from '../../../shared/api/delivery'
import { useAppStore } from '../../../shared/stores/appStore'
import type { OrderStatus } from '../../../features/vicego/types'
import { Check, CircleX, Star } from 'lucide-react'

const statusLabels: Record<OrderStatus, string> = {
  placed: 'Pedido realizado',
  preparing: 'Preparando',
  on_the_way: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const orderSteps: OrderStatus[] = ['placed', 'preparing', 'on_the_way', 'delivered']

function makeDotIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid rgba(255,255,255,0.85);box-shadow:0 2px 8px rgba(0,0,0,0.25);"></span>`,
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

export default function GoOrder() {
  const { id = '' } = useParams()
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)
  const { data: order, isLoading, isError, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => fetchOrder(id),
    refetchInterval: 2000,
    enabled: !!id,
  })
  const [progress, setProgress] = useState(0)
  const [rating, setRating] = useState(0)
  const [ratingSubmitting, setRatingSubmitting] = useState(false)
  const [tipChoice, setTipChoice] = useState<number | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [confirmCancel, setConfirmCancel] = useState(false)

  useEffect(() => {
    if (!order) return
    if (order.status === 'delivered' || order.status === 'cancelled') {
      if (useAppStore.getState().liveActivity?.app === 'go') {
        setLiveActivity(null)
      }
      return
    }
    setLiveActivity({
      app: 'go',
      message: `${order.restaurantName} · ${statusLabels[order.status]}`,
      to: `/go/order/${order.id}`,
    })
  }, [order, setLiveActivity])

  const pushToast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const toastId = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id: toastId, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== toastId)), 3200)
  }

  const cancel = useMutation({
    mutationFn: () => cancelOrder(id),
    onSuccess: async () => {
      setConfirmCancel(false)
      pushToast('Pedido cancelado.', 'success')
      await refetch()
    },
    onError: () => pushToast('No pudimos cancelar el pedido. Intenta de nuevo.', 'error'),
  })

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

  if (isLoading && !order) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <Skeleton className="h-12 w-64 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-3xl p-4 md:p-8">
        <ErrorState
          title="No pudimos cargar tu pedido"
          message="Verifica tu conexión o intenta nuevamente."
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const currentIdx = orderSteps.indexOf(order.status)
  const etaMin = order.status === 'on_the_way' ? Math.max(1, Math.round((1 - progress) * 12)) : null

  const handleContact = () => {
    pushToast('Disponible cuando el repartidor esté en camino.', 'info')
  }

  const handleSendRating = async () => {
    if (rating <= 0) {
      pushToast('Selecciona una calificación antes de enviar.', 'info')
      return
    }
    setRatingSubmitting(true)
    try {
      await rateOrder(id, rating)
      pushToast('Gracias por tu calificación.', 'success')
    } catch {
      pushToast('No pudimos guardar tu calificación. Intenta de nuevo.', 'error')
    } finally {
      setRatingSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-10 w-10 place-items-center rounded-card bg-app-accent/10 text-app-accent">
          <GoTrackingIcon size={20} aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-sm text-app-muted">ViceGO</p>
          <h1 className="font-display text-2xl text-app-text md:text-3xl">Seguimiento del pedido</h1>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-6 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge tone={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'accent'}>
              {statusLabels[order.status]}
            </Badge>
            {etaMin !== null && (
              <div className="rounded-card border border-app-border bg-app-elevated/60 px-4 py-2">
                <p className="text-xs text-app-muted">Llegada estimada</p>
                <p className="text-lg font-semibold text-app-text">{etaMin} min</p>
              </div>
            )}
            {order.status === 'delivered' && (
              <div className="rounded-card border border-app-border bg-app-elevated/60 px-4 py-2">
                <p className="text-xs text-app-muted">Estado</p>
                <p className="text-sm font-medium text-app-text">Tu pedido ha llegado</p>
              </div>
            )}
            {order.status === 'placed' || order.status === 'preparing' ? (
              <div className="rounded-card border border-app-border bg-app-elevated/60 px-4 py-2">
                <p className="text-xs text-app-muted">Estado</p>
                <p className="text-sm font-medium text-app-text">Estamos preparando tu pedido</p>
              </div>
            ) : null}
          </div>

          <div className="space-y-1" aria-live="polite">
            {orderSteps.map((s, i) => {
              const done = i <= currentIdx && order.status !== 'cancelled'
              const active = i === currentIdx && order.status !== 'cancelled'
              const isLast = i === orderSteps.length - 1
              return (
                <div key={s} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-0.5 grid h-7 w-7 place-items-center rounded-full border text-xs font-medium ${
                        done
                          ? 'border-app-success/60 bg-app-success/15 text-app-success'
                          : 'border-app-border text-app-muted'
                      }`}
                    >
                      {done && !active ? <Check size={14} aria-hidden="true" /> : i + 1}
                    </span>
                    {!isLast && (
                      <span
                        className={`my-1 w-px flex-1 min-h-6 ${done && i < currentIdx ? 'bg-app-success/50' : 'bg-app-border'}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className={`pb-5 ${isLast ? 'pb-0' : ''}`}>
                    <p className={`font-medium ${active ? 'text-app-text' : done ? 'text-app-text/90' : 'text-app-muted'}`}>
                      {statusLabels[s]}
                    </p>
                    {active && <p className="mt-0.5 text-xs text-app-muted">Actualizado en tiempo real</p>}
                  </div>
                </div>
              )
            })}
            {order.status === 'cancelled' && (
              <p className="pt-2 text-sm text-app-danger">Este pedido fue cancelado.</p>
            )}
          </div>

          {order.courier && order.status !== 'placed' && (
            <div className="rounded-card border border-app-border bg-app-elevated/40 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-card bg-app-accent/10 text-app-accent">
                  <GoCourierIcon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-app-muted">Repartidor</p>
                  <p className="font-semibold text-app-text">{order.courier.name}</p>
                  <p className="text-sm text-app-muted">{order.courier.vehicle} · {order.courier.rating.toFixed(1)}</p>
                </div>
                <span className="hidden sm:grid h-10 w-10 place-items-center rounded-card border border-app-border text-app-muted">
                  <GoMotorbikeIcon size={20} aria-hidden="true" />
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={handleContact} title="Disponible cuando el repartidor esté en camino">
                  Llamar
                </Button>
                <Button size="sm" variant="secondary" onClick={handleContact} title="Disponible cuando el repartidor esté en camino">
                  Chat
                </Button>
              </div>
            </div>
          )}

          <div className="border-t border-app-border pt-4 text-sm text-app-muted">
            Total: <DualPrice value={order.total} inline className="font-semibold text-app-text" />
            <span className="mx-2 text-app-border-strong">·</span>
            {order.address}
          </div>
          {(order.status === 'placed' || order.status === 'on_the_way') && (
            <Button
              variant="secondary"
              className="w-full border border-app-danger/35 bg-app-danger/10 text-app-danger hover:border-app-danger/55 hover:bg-app-danger/15"
              onClick={() => setConfirmCancel(true)}
            >
              <CircleX size={18} aria-hidden="true" />
              Cancelar pedido
            </Button>
          )}
        </Card>

        <Card className="overflow-hidden p-2 md:p-3">
          {route.length > 1 && route[0] && route[route.length - 1] ? (
            <MapContainer
              center={route[0]}
              zoom={14}
              style={{ height: 360, width: '100%', borderRadius: 16 }}
              scrollWheelZoom={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
              <FitRoute route={route} />
              <Polyline positions={route} pathOptions={{ color: '#28D8D0', weight: 4, opacity: 0.9 }} />
              <Marker position={route[0]} icon={makeDotIcon('#FF6B78')} />
              <Marker position={route[route.length - 1]!} icon={makeDotIcon('#FF3D91')} />
              {courierPos && <Marker position={courierPos} icon={makeDotIcon('#2DD4A7')} />}
            </MapContainer>
          ) : (
            <div className="flex h-[360px] items-center justify-center text-app-muted">Mapa no disponible</div>
          )}
          <div className="p-3 text-sm text-app-muted" aria-live="polite">
            {order.status === 'on_the_way'
              ? `Tu repartidor está en camino. ETA aproximado: ${etaMin ?? '—'} min.`
              : order.status === 'delivered'
                ? 'Tu pedido ha llegado.'
                : order.status === 'cancelled'
                  ? 'Este pedido fue cancelado.'
                  : 'Estamos preparando tu pedido.'}
          </div>
        </Card>
      </div>

      {order.status === 'delivered' && (
        <Card className="space-y-4 p-5 md:p-6">
          <h2 className="font-display text-lg text-app-text">Califica tu experiencia</h2>
          <div className="flex gap-1" role="group" aria-label="Calificación de estrellas">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRating(s)}
                aria-label={`${s} estrella${s > 1 ? 's' : ''}`}
                className={`rounded-md p-1 transition-colors ${rating >= s ? 'text-amber-400' : 'text-app-muted hover:text-app-text'}`}
              >
                <Star size={24} fill={rating >= s ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-app-muted">Propina posterior:</span>
            {[0, 1, 2, 3].map((v) => (
              <Chip key={v} selected={tipChoice === v} onClick={() => { setTipChoice(v); pushToast('La propina se configura en el cierre del pedido.', 'info') }}>
                ${v}
              </Chip>
            ))}
          </div>
          <Button variant="secondary" loading={ratingSubmitting} onClick={() => void handleSendRating()}>
            Enviar calificación
          </Button>
        </Card>
      )}

      <Sheet
        open={confirmCancel}
        onClose={() => {
          if (!cancel.isPending) setConfirmCancel(false)
        }}
        title="Cancelar pedido"
      >
        <div className="space-y-4">
          <p className="text-sm text-app-text">
            ¿Seguro que quieres cancelar este pedido? Solo se puede cancelar mientras siga en curso.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              className="flex-1 bg-app-danger text-white shadow-sm hover:brightness-110"
              loading={cancel.isPending}
              onClick={() => cancel.mutate()}
            >
              <CircleX size={16} aria-hidden="true" />
              Sí, cancelar pedido
            </Button>
            <Button
              className="flex-1"
              variant="ghost"
              disabled={cancel.isPending}
              onClick={() => setConfirmCancel(false)}
            >
              Mantener pedido
            </Button>
          </div>
        </div>
      </Sheet>

      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  )
}
