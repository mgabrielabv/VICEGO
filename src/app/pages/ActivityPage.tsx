import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, ReceiptText } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  GoOrderBagIcon,
  RidesCarIcon,
  Skeleton,
  Tabs,
} from '../../shared/ui'
import { formatMoney } from '../../shared/lib/format'
import { useRidesStore } from '../../features/viceRides/store'
import type { Order, OrderStatus } from '../../features/vicego/types'
import type { Trip, TripStatus } from '../../features/viceRides/types'

const orderStatus: Record<OrderStatus, { label: string; tone: 'neutral' | 'accent' | 'success' | 'danger' }> = {
  placed: { label: 'Realizado', tone: 'accent' },
  preparing: { label: 'Preparando', tone: 'accent' },
  on_the_way: { label: 'En camino', tone: 'accent' },
  delivered: { label: 'Entregado', tone: 'success' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
}

const tripStatus: Record<TripStatus, { label: string; tone: 'neutral' | 'accent' | 'success' | 'danger' }> = {
  searching: { label: 'Buscando', tone: 'accent' },
  driver_assigned: { label: 'Asignado', tone: 'accent' },
  arriving: { label: 'En camino', tone: 'accent' },
  in_trip: { label: 'En viaje', tone: 'accent' },
  completed: { label: 'Completado', tone: 'success' },
  cancelled: { label: 'Cancelado', tone: 'danger' },
}

const rideTypeLabels: Record<Trip['type'], string> = {
  basic: 'VICE Basic',
  comfort: 'VICE Comfort',
  xl: 'VICE XL',
  moto: 'VICE Moto',
}

const activeOrderStatuses: OrderStatus[] = ['placed', 'preparing', 'on_the_way']
const activeTripStatuses: TripStatus[] = ['searching', 'driver_assigned', 'arriving', 'in_trip']

function when(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const sameDay = date.toDateString() === now.toDateString()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const label = sameDay
    ? 'Hoy'
    : date.toDateString() === yesterday.toDateString()
      ? 'Ayer'
      : date.toLocaleDateString('es-VE', { day: 'numeric', month: 'short' })
  const time = date.toLocaleTimeString('es-VE', { hour: 'numeric', minute: '2-digit' })
  return `${label} · ${time}`
}

async function fetchOrders() {
  const res = await fetch('/api/orders')
  if (!res.ok) throw new Error('No pudimos cargar tus pedidos')
  return (await res.json()) as { items: Order[] }
}

async function fetchTrips() {
  const res = await fetch('/api/rides/history')
  if (!res.ok) throw new Error('No pudimos cargar tus viajes')
  return (await res.json()) as { items: Trip[] }
}

export default function ActivityPage() {
  const [tab, setTab] = useState<'go' | 'rides'>('go')
  const localHistory = useRidesStore((s) => s.history)

  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: fetchOrders, refetchInterval: 6000 })
  const tripsQuery = useQuery({ queryKey: ['rides-history'], queryFn: fetchTrips, refetchInterval: 6000 })

  const orders = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data])
  const serverTrips = useMemo(() => tripsQuery.data?.items ?? [], [tripsQuery.data])
  const serverTripIds = useMemo(() => new Set(serverTrips.map((trip) => trip.id)), [serverTrips])
  const trips = useMemo(() => {
    const merged = [...serverTrips, ...localHistory.filter((trip) => !serverTripIds.has(trip.id))]
    return merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [localHistory, serverTrips, serverTripIds])

  const activeQuery = tab === 'go' ? ordersQuery : tripsQuery
  const isLoading = activeQuery.isLoading
  const isError = activeQuery.isError

  const activeOrders = orders.filter((order) => activeOrderStatuses.includes(order.status)).length
  const activeTrips = trips.filter((trip) => activeTripStatuses.includes(trip.status)).length

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-app-accent">VICE</p>
          <h1 className="font-display text-2xl text-app-text md:text-3xl">Tu actividad</h1>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-chip bg-app-elevated px-3.5 py-2 text-xs font-semibold text-app-text transition-colors hover:bg-app-border-strong"
        >
          Ecosistema VICE
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </header>

      <Tabs
        tabs={[
          { id: 'go', label: `Pedidos${activeOrders ? ` · ${activeOrders}` : ''}` },
          { id: 'rides', label: `Viajes${activeTrips ? ` · ${activeTrips}` : ''}` },
        ]}
        active={tab}
        onChange={(id) => setTab(id === 'rides' ? 'rides' : 'go')}
        className="w-full [&>button]:flex-1"
      />

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <ErrorState
          title={tab === 'go' ? 'No pudimos cargar tus pedidos' : 'No pudimos cargar tus viajes'}
          message="Revisa tu conexión e inténtalo nuevamente."
          onRetry={() => void (tab === 'go' ? ordersQuery.refetch() : tripsQuery.refetch())}
        />
      )}

      {!isLoading && tab === 'go' && !isError && orders.length === 0 && (
        <EmptyState
          icon={<GoOrderBagIcon size={24} />}
          title="Sin pedidos aún"
          description="Cuando pidas comida en ViceGO, tu historial aparecerá aquí."
          action={
            <Link to="/go">
              <Button size="sm">Explorar restaurantes</Button>
            </Link>
          }
        />
      )}

      {!isLoading && tab === 'rides' && !isError && trips.length === 0 && (
        <EmptyState
          icon={<RidesCarIcon size={24} />}
          title="Sin viajes aún"
          description="Cuando solicites un viaje en ViceRides, aparecerá aquí."
          action={
            <Link to="/rides">
              <Button size="sm">Pedir un viaje</Button>
            </Link>
          }
        />
      )}

      {!isLoading && tab === 'go' && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order) => {
            const status = orderStatus[order.status]
            const active = activeOrderStatuses.includes(order.status)
            const itemCount = order.lines.reduce((total, line) => total + line.qty, 0)
            return (
              <article
                key={order.id}
                className="flex flex-col gap-4 rounded-2xl bg-app-surface p-4 shadow-card sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-app-accent/10 text-app-accent">
                      <ReceiptText size={22} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base text-app-text">{order.restaurantName}</h2>
                      <p className="text-xs text-app-muted">
                        {when(order.createdAt)} · {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'}
                      </p>
                    </div>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-app-border pt-3">
                  <span className="font-display text-lg tabular-nums text-app-text">{formatMoney(order.total)}</span>
                  {active ? (
                    <Link to={`/go/order/${order.id}`}>
                      <Button size="sm">Seguir pedido</Button>
                    </Link>
                  ) : (
                    <Link to={`/go/restaurant/${order.restaurantId}`}>
                      <Button size="sm" variant="secondary">
                        Ver restaurante
                      </Button>
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!isLoading && tab === 'rides' && trips.length > 0 && (
        <div className="space-y-3">
          {trips.map((trip) => {
            const status = tripStatus[trip.status]
            const active = activeTripStatuses.includes(trip.status)
            const serverBacked = serverTripIds.has(trip.id)
            return (
              <article
                key={trip.id}
                className="flex flex-col gap-4 rounded-2xl bg-app-surface p-4 shadow-card sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-app-accent/10 text-app-accent">
                      <RidesCarIcon size={22} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base text-app-text">{trip.destination.line1}</h2>
                      <p className="text-xs text-app-muted">
                        {when(trip.createdAt)} · {rideTypeLabels[trip.type]}
                      </p>
                    </div>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-app-border pt-3">
                  <span className="font-display text-lg tabular-nums text-app-text">{formatMoney(trip.price)}</span>
                  {serverBacked || active ? (
                    <Link to={`/rides/trip/${trip.id}`}>
                      <Button size="sm" variant={active ? 'primary' : 'secondary'}>
                        Ver viaje
                      </Button>
                    </Link>
                  ) : (
                    <span className="text-xs text-app-muted">{trip.distanceKm} km · {trip.durationMin} min</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
