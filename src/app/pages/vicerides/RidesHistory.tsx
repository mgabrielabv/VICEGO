import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  RidesCarIcon,
  RidesClockIcon,
  RidesRouteIcon,
  Skeleton,
} from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import type { Trip, TripStatus } from '../../../features/viceRides/types'

const statusLabels: Record<TripStatus, string> = {
  searching: 'Buscando',
  driver_assigned: 'Asignado',
  arriving: 'En camino',
  in_trip: 'En viaje',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

const rideTypeLabels: Record<Trip['type'], string> = {
  basic: 'Básico',
  comfort: 'Comfort',
  xl: 'XL',
  moto: 'Moto',
}

export default function RidesHistory() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['rides-history'],
    queryFn: async () => {
      const res = await fetch('/api/rides/history')
      if (!res.ok) throw new Error('Error al cargar historial')
      return (await res.json()) as { items: Trip[] }
    },
    refetchInterval: 4000,
  })
  const items = data?.items ?? []

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">ViceRides</p>
        <h1 className="font-display text-2xl text-app-text md:text-3xl">Actividad</h1>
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
          title="No pudimos cargar tu actividad"
          message="Revisa tu conexión e inténtalo nuevamente."
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && items.length === 0 && (
        <EmptyState
          icon={<RidesCarIcon size={24} />}
          title="Sin viajes aún"
          description="Cuando solicites un viaje en ViceRides aparecerá aquí."
          action={
            <Link to="/rides">
              <Button size="sm">Pedir viaje</Button>
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        {items.map((t) => (
          <Card key={t.id} className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-app-text truncate">
                    {t.origin.line1} → {t.destination.line1}
                  </span>
                  <Badge tone={t.status === 'completed' ? 'success' : t.status === 'cancelled' ? 'danger' : 'accent'}>
                    {statusLabels[t.status]}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-app-muted">
                  <span>{new Date(t.createdAt).toLocaleString()}</span>
                  <span>· {rideTypeLabels[t.type]}</span>
                  <span className="inline-flex items-center gap-1">
                    <RidesRouteIcon size={13} /> {t.distanceKm} km
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RidesClockIcon size={13} /> {t.durationMin} min
                  </span>
                </div>
              </div>
              <div className="text-base font-semibold text-app-text tabular-nums">{formatMoney(t.price)}</div>
            </div>
            <div className="flex gap-2">
              <Link to={`/rides/trip/${t.id}`}>
                <Button size="sm" variant="secondary">
                  Ver detalle
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
