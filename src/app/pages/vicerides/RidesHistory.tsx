import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Button, Card, Skeleton } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import type { Trip } from '../../../features/viceRides/types'

export default function RidesHistory() {
  const { data, isLoading } = useQuery({ queryKey: ['rides-history'], queryFn: async () => (await (await fetch('/api/rides/history')).json()) as { items: Trip[] }, refetchInterval: 4000 })
  const items = data?.items ?? []
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-4">
      <h1 className="font-display text-2xl text-vice-cyan">Actividad</h1>
      {isLoading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>}
      {!isLoading && items.length === 0 && <Card className="p-8 text-center space-y-2"><div className="text-4xl">🚗</div><h2 className="font-display text-lg text-vice-text">Sin viajes aún</h2><p className="text-vice-muted">Tus viajes aparecerán aquí.</p></Card>}
      <div className="space-y-3">
        {items.map((t) => (
          <Card key={t.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-vice-text">{t.origin.line1} → {t.destination.line1}</div>
                <div className="text-xs text-vice-muted">{new Date(t.createdAt).toLocaleString()} · {t.status} · {t.type}</div>
              </div>
              <div className="font-semibold text-vice-text">{formatMoney(t.price)}</div>
            </div>
            <div className="flex gap-2"><Link to={`/rides/trip/${t.id}`}><Button size="sm" variant="secondary">Ver</Button></Link></div>
          </Card>
        ))}
      </div>
    </div>
  )
}
