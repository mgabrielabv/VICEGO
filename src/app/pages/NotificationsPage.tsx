import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Bell, Car, CheckCircle2, ReceiptText, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../shared/ui'
import { formatMoney } from '../../shared/lib/format'
import { useRidesStore } from '../../features/viceRides/store'
import type { Order, OrderStatus } from '../../features/vicego/types'
import type { Trip, TripStatus } from '../../features/viceRides/types'

type Notice = {
  id: string
  app: 'go' | 'rides'
  title: string
  body: string
  at: string
  href?: string
  icon: 'order' | 'ride' | 'check' | 'promo'
}

const READ_KEY = 'vice-notifications-read'

const activeOrderStatuses: OrderStatus[] = ['placed', 'preparing', 'on_the_way']
const activeTripStatuses: TripStatus[] = ['searching', 'driver_assigned', 'arriving', 'in_trip']

const rideTypeLabels: Record<Trip['type'], string> = {
  basic: 'VICE Basic',
  comfort: 'VICE Comfort',
  xl: 'VICE XL',
  moto: 'VICE Moto',
}

const orderTitles: Partial<Record<OrderStatus, string>> = {
  placed: 'Pedido confirmado',
  preparing: 'Están preparando tu pedido',
  on_the_way: 'Tu pedido va en camino',
  delivered: 'Pedido entregado',
  cancelled: 'Pedido cancelado',
}

const tripTitles: Partial<Record<TripStatus, string>> = {
  searching: 'Buscando conductor cercano',
  driver_assigned: 'Conductor asignado',
  arriving: 'Tu conductor está llegando',
  in_trip: 'Viaje en curso',
  completed: 'Viaje completado',
  cancelled: 'Viaje cancelado',
}

function loadRead(): string[] {
  try {
    const raw = localStorage.getItem(READ_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function ago(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.max(0, Math.floor(diff / 60_000))
  if (minutes < 1) return 'Ahora'
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `Hace ${hours} h`
  const days = Math.floor(hours / 24)
  return `Hace ${days} d`
}

async function fetchOrders() {
  const res = await fetch('/api/orders')
  if (!res.ok) throw new Error('No pudimos cargar tus notificaciones')
  return (await res.json()) as { items: Order[] }
}

async function fetchTrips() {
  const res = await fetch('/api/rides/history')
  if (!res.ok) throw new Error('No pudimos cargar tus notificaciones')
  return (await res.json()) as { items: Trip[] }
}

function NoticeIcon({ icon }: { icon: Notice['icon'] }) {
  const Icon = icon === 'order' ? ReceiptText : icon === 'ride' ? Car : icon === 'check' ? CheckCircle2 : Sparkles
  return <Icon size={19} aria-hidden="true" />
}

export default function NotificationsPage() {
  const localHistory = useRidesStore((s) => s.history)
  const [readIds, setReadIds] = useState<string[]>(loadRead)

  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: fetchOrders, refetchInterval: 6000 })
  const tripsQuery = useQuery({ queryKey: ['rides-history'], queryFn: fetchTrips, refetchInterval: 6000 })

  const orders = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data])
  const serverTrips = useMemo(() => tripsQuery.data?.items ?? [], [tripsQuery.data])
  const serverTripIds = useMemo(() => new Set(serverTrips.map((trip) => trip.id)), [serverTrips])

  const notices = useMemo<Notice[]>(() => {
    const list: Notice[] = []

    for (const order of orders) {
      const isActive = activeOrderStatuses.includes(order.status)
      list.push({
        id: `order-${order.id}-${order.status}`,
        app: 'go',
        title: orderTitles[order.status] ?? 'Actualización de tu pedido',
        body: `${order.restaurantName} · ${formatMoney(order.total)}`,
        at: order.createdAt,
        href: isActive ? `/go/order/${order.id}` : `/go/restaurant/${order.restaurantId}`,
        icon: order.status === 'delivered' ? 'check' : 'order',
      })
    }

    const trips = [...serverTrips, ...localHistory.filter((trip) => !serverTripIds.has(trip.id))]
    for (const trip of trips) {
      const isActive = activeTripStatuses.includes(trip.status)
      list.push({
        id: `trip-${trip.id}-${trip.status}`,
        app: 'rides',
        title: tripTitles[trip.status] ?? 'Actualización de tu viaje',
        body: `${rideTypeLabels[trip.type]} · ${trip.destination.line1} · ${formatMoney(trip.price)}`,
        at: trip.createdAt,
        href: isActive || serverTripIds.has(trip.id) ? `/rides/trip/${trip.id}` : undefined,
        icon: trip.status === 'completed' ? 'check' : 'ride',
      })
    }

    return list.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10)
  }, [localHistory, orders, serverTripIds, serverTrips])

  const unread = notices.filter((notice) => !readIds.includes(notice.id))
  const isLoading = ordersQuery.isLoading || tripsQuery.isLoading

  const markAllRead = () => {
    const ids = notices.map((notice) => notice.id)
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(ids))
    } catch {
      /* storage can be unavailable in private mode */
    }
    setReadIds(ids)
  }

  return (
    <div className="mx-auto max-w-3xl pb-6">
      <header className="flex items-center justify-between gap-3 border-b border-app-border px-4 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Volver al ecosistema VICE"
            className="grid h-10 w-10 place-items-center rounded-full border border-app-border bg-app-surface text-app-text transition-colors hover:bg-app-elevated"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <div>
            <h1 className="font-display text-xl text-app-text">Notificaciones</h1>
            <p className="text-xs text-app-muted">{unread.length ? `${unread.length} sin leer` : 'Todo al día'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          disabled={unread.length === 0}
          className="text-xs font-semibold text-app-accent transition-opacity disabled:opacity-40"
        >
          Marcar leídas
        </button>
      </header>

      <main className="space-y-6 px-4 py-5 md:px-8">
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl bg-app-elevated" />
            ))}
          </div>
        )}

        {!isLoading && notices.length === 0 && (
          <EmptyState
            icon={<Bell size={24} />}
            title="Sin notificaciones aún"
            description="Aquí verás el avance de tus pedidos y viajes en tiempo real."
            action={
              <Link to="/" className="text-sm font-semibold text-app-accent">
                Volver al inicio
              </Link>
            }
          />
        )}

        {!isLoading && notices.length > 0 && (
          <div className="space-y-3">
            {notices.map((notice) => {
              const isUnread = !readIds.includes(notice.id)
              const accent = notice.app === 'go' ? 'border-[#FF3D91]' : 'border-[#A855F7]'
              const iconTone =
                notice.app === 'go'
                  ? 'bg-[#FF3D91]/10 text-[#FF3D91]'
                  : 'bg-[#A855F7]/12 text-[#7C3AED]'

              const content = (
                <div
                  className={`flex items-start gap-3 rounded-2xl border-l-4 bg-app-surface p-4 shadow-card transition-colors ${accent} ${
                    isUnread ? '' : 'opacity-80'
                  }`}
                >
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${iconTone}`}>
                    <NoticeIcon icon={notice.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="flex items-center gap-2 font-display text-sm text-app-text">
                        {notice.title}
                        {isUnread && <span className="h-1.5 w-1.5 rounded-full bg-[#FF3D91]" aria-label="Sin leer" />}
                      </h2>
                      <span className="shrink-0 text-[11px] text-app-muted">{ago(notice.at)}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-app-muted">{notice.body}</p>
                  </div>
                </div>
              )

              return notice.href ? (
                <Link key={notice.id} to={notice.href} className="block">
                  {content}
                </Link>
              ) : (
                <div key={notice.id}>{content}</div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
