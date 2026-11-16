import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Chip, Skeleton } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { useCartStore } from '../../../features/vicego/cartStore'
import type { Order } from '../../../features/vicego/types'

export default function GoOrders() {
  const [tab, setTab] = useState<'active' | 'past'>('active')
  const replaceWith = useCartStore((s) => s.replaceWith)
  const { data, isLoading } = useQuery({ queryKey: ['orders'], queryFn: async () => (await (await fetch('/api/orders')).json()) as { items: Order[] }, refetchInterval: 4000 })

  const items = useMemo(() => data?.items ?? [], [data])
  const active = useMemo(() => items.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled'), [items])
  const past = useMemo(() => items.filter((o) => o.status === 'delivered' || o.status === 'cancelled'), [items])
  const list = tab === 'active' ? active : past

  const reorder = (o: Order) => {
    replaceWith(o.lines.map((l) => ({ ...l })))
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-4">
      <h1 className="font-display text-2xl text-vice-text">Pedidos</h1>
      <div className="flex gap-2">
        <Chip selected={tab === 'active'} onClick={() => setTab('active')}>En curso</Chip>
        <Chip selected={tab === 'past'} onClick={() => setTab('past')}>Pasados</Chip>
      </div>

      {isLoading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>}
      {!isLoading && list.length === 0 && (
        <Card className="p-8 text-center space-y-2">
          <div className="text-4xl">📦</div>
          <h2 className="font-display text-lg text-vice-text">{tab === 'active' ? 'Sin pedidos en curso' : 'Aún no tienes pedidos'}</h2>
          <p className="text-vice-muted">Cuando hagas un pedido aparecerá aquí.</p>
        </Card>
      )}

      <div className="space-y-3">
        {list.map((o) => (
          <Card key={o.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-vice-text">{o.restaurantName}</div>
                <div className="text-xs text-vice-muted">{new Date(o.createdAt).toLocaleString()} · {o.status}</div>
              </div>
              <div className="font-semibold text-vice-text">{formatMoney(o.total)}</div>
            </div>
            <div className="text-sm text-vice-muted line-clamp-1">{o.lines.map((l) => `${l.qty}x ${l.name}`).join(', ')}</div>
            <div className="flex gap-2">
              <Link to={`/go/order/${o.id}`}><Button size="sm" variant="secondary">Ver detalle</Button></Link>
              {tab === 'past' && <Button size="sm" onClick={() => reorder(o)}>Volver a pedir</Button>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
