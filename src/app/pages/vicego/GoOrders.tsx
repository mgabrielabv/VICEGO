import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  GoOrderBagIcon,
  Skeleton,
  Tabs,
  ToastViewport,
  type ToastItem,
} from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { useCartStore } from '../../../features/vicego/cartStore'
import type { Order, OrderStatus } from '../../../features/vicego/types'

const statusLabels: Record<OrderStatus, string> = {
  placed: 'Realizado',
  preparing: 'Preparando',
  on_the_way: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export default function GoOrders() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'active' | 'past'>('active')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const replaceWith = useCartStore((s) => s.replaceWith)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders')
      if (!res.ok) throw new Error('Error al cargar pedidos')
      return (await res.json()) as { items: Order[] }
    },
    refetchInterval: 4000,
  })

  const items = useMemo(() => data?.items ?? [], [data])
  const active = useMemo(() => items.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled'), [items])
  const past = useMemo(() => items.filter((o) => o.status === 'delivered' || o.status === 'cancelled'), [items])
  const list = tab === 'active' ? active : past

  const reorder = (o: Order) => {
    replaceWith(o.lines.map((l) => ({ ...l })))
    setToasts((prev) => [...prev, { id: String(Date.now()), message: 'Productos cargados al carrito', tone: 'success' }])
    navigate('/go/cart')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">ViceGO</p>
          <h1 className="font-display text-2xl text-app-text md:text-3xl">Pedidos</h1>
        </div>
        <Tabs
          tabs={[
            { id: 'active', label: `En curso (${active.length})` },
            { id: 'past', label: `Pasados (${past.length})` },
          ]}
          active={tab}
          onChange={(id) => setTab(id as 'active' | 'past')}
        />
      </header>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-card" />
          ))}
        </div>
      )}

      {isError && (
        <ErrorState
          title="No pudimos cargar tus pedidos"
          message="Revisa tu conexión e inténtalo nuevamente."
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && list.length === 0 && (
        <EmptyState
          icon={<GoOrderBagIcon size={24} />}
          title={tab === 'active' ? 'Sin pedidos en curso' : 'Aún no tienes pedidos pasados'}
          description="Cuando hagas un pedido en ViceGO aparecerá aquí para seguirlo."
          action={
            <Link to="/go">
              <Button size="sm">Explorar restaurantes</Button>
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        {list.map((o) => (
          <Card key={o.id} className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-app-text">{o.restaurantName}</span>
                  <Badge tone={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'danger' : 'accent'}>
                    {statusLabels[o.status]}
                  </Badge>
                </div>
                <p className="text-xs text-app-muted">{new Date(o.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-base font-semibold text-app-text tabular-nums">{formatMoney(o.total)}</div>
            </div>
            <p className="line-clamp-1 text-sm text-app-muted">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to={`/go/order/${o.id}`}>
                <Button size="sm" variant="secondary">
                  Ver detalle
                </Button>
              </Link>
              {tab === 'past' && (
                <Button size="sm" onClick={() => reorder(o)}>
                  Volver a pedir
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  )
}
