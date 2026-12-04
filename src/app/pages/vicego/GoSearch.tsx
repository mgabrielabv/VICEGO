import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Chip, DualPrice, EmptyState, ErrorState, Sheet, Skeleton } from '../../../shared/ui'
import { fetchCommerces } from '../../../shared/api/delivery'

const cuisines = ['Pizza', 'Burgers', 'Sushi', 'Tacos', 'Arepas', 'Pollo frito', 'Postres', 'Saludable', 'Café', 'Parrilla', 'Empanadas', 'Helados']

export default function GoSearch() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [cuisine, setCuisine] = useState<string | null>(() => searchParams.get('cuisine'))
  const [minRating, setMinRating] = useState(0)
  const [freeDelivery, setFreeDelivery] = useState(false)
  const [maxEta, setMaxEta] = useState(99)
  const [sort, setSort] = useState('relevance')
  const [recent, setRecent] = useState<string[]>(() => JSON.parse(localStorage.getItem('vice-recent-search') || '[]'))

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 300)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    if (!debounced.trim()) return
    setRecent((prev) => {
      const next = [debounced, ...prev.filter((x) => x !== debounced)].slice(0, 6)
      localStorage.setItem('vice-recent-search', JSON.stringify(next))
      return next
    })
  }, [debounced])

  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (cuisine) next.set('cuisine', cuisine)
        else next.delete('cuisine')
        return next
      },
      { replace: true },
    )
  }, [cuisine, setSearchParams])

  // El backend solo permite listar comercios activos: el filtrado es local.
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['commerces'],
    queryFn: () => fetchCommerces(100),
  })

  const items = useMemo(() => {
    const needle = debounced.trim().toLowerCase()
    const filtered = (data ?? []).filter((restaurant) => {
      if (needle && !`${restaurant.name} ${restaurant.cuisine.join(' ')}`.toLowerCase().includes(needle)) {
        return false
      }
      if (cuisine && !restaurant.cuisine.includes(cuisine)) return false
      if (restaurant.rating < minRating) return false
      if (freeDelivery && restaurant.deliveryFee !== 0) return false
      if (restaurant.etaMax > maxEta) return false
      return true
    })
    if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating)
    if (sort === 'time') filtered.sort((a, b) => a.etaMax - b.etaMax)
    if (sort === 'delivery') filtered.sort((a, b) => a.deliveryFee - b.deliveryFee)
    return filtered
  }, [cuisine, data, debounced, freeDelivery, maxEta, minRating, sort])

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">ViceGO</p>
        <h1 className="font-display text-3xl tracking-[0.02em] text-app-text md:text-4xl">Buscar</h1>
      </header>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-app-muted" size={18} aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-12 w-full rounded-[20px] border border-app-border bg-app-surface pl-12 pr-4 text-sm text-app-text placeholder:text-app-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
            placeholder="Buscar comida o restaurantes"
            aria-label="Buscar comida o restaurantes"
          />
        </div>
        <Button variant="secondary" onClick={() => setFiltersOpen(true)} aria-label="Abrir filtros">
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span className="hidden sm:inline">Filtros</span>
        </Button>
      </div>

      {!q && recent.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-app-muted">Búsquedas recientes</div>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <Chip key={r} onClick={() => setQ(r)}>
                {r}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-[20px]" />
          ))}
        </div>
      )}

      {error && (
        <ErrorState
          title="No pudimos cargar los resultados"
          message="Revisa tu conexión e inténtalo de nuevo."
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState
          title="No encontramos nada"
          description="Prueba con otra búsqueda o ajusta los filtros."
        />
      )}

      {!isLoading && !error && items.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((r) => (
            <Link
              key={r.id}
              to={`/go/restaurant/${r.id}`}
              className="flex gap-4 rounded-[20px] border border-app-border bg-app-surface p-4 transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
            >
              <div
                className="h-24 w-24 shrink-0 rounded-[16px] bg-app-elevated bg-cover bg-center"
                style={{ backgroundImage: `url(${r.cover})` }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-display text-lg tracking-[0.02em] text-app-text">{r.name}</h3>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-app-text">
                    <Star size={13} className="text-app-accent" aria-hidden="true" />
                    {r.rating}
                  </span>
                </div>
                <div className="text-xs uppercase tracking-[0.08em] text-app-muted">{r.cuisine.join(' · ')}</div>
                <div className="text-sm text-app-text">
                  {r.etaMin}-{r.etaMax} min
                </div>
                <div className="text-sm">
                  {r.deliveryFee === 0 ? (
                    <span className="text-app-success">Envío gratis</span>
                  ) : (
                    <span className="text-app-muted">
                      Envío <DualPrice value={r.deliveryFee} inline />
                    </span>
                  )}
                  {!r.isOpen && <span className="ml-2 text-app-danger">Cerrado</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-app-muted">Cocina</div>
            <div className="flex flex-wrap gap-2">
              {cuisines.map((c) => (
                <Chip key={c} selected={cuisine === c} onClick={() => setCuisine(cuisine === c ? null : c)}>
                  {c}
                </Chip>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-[0.14em] text-app-muted" htmlFor="go-search-rating">
              Rating mínimo: {minRating || 'cualquiera'}
            </label>
            <input
              id="go-search-rating"
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full accent-app-accent"
            />
          </div>
          <label className="flex items-center gap-3 text-sm text-app-text">
            <input
              type="checkbox"
              checked={freeDelivery}
              onChange={(e) => setFreeDelivery(e.target.checked)}
              className="h-4 w-4 rounded border-app-border accent-app-accent"
            />
            Envío gratis
          </label>
          <div className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-[0.14em] text-app-muted" htmlFor="go-search-eta">
              Tiempo máximo: {maxEta > 60 ? 'cualquiera' : `${maxEta} min`}
            </label>
            <input
              id="go-search-eta"
              type="range"
              min={20}
              max={70}
              step={5}
              value={maxEta}
              onChange={(e) => setMaxEta(Number(e.target.value))}
              className="w-full accent-app-accent"
            />
          </div>
          <div className="space-y-3">
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-app-muted">Ordenar por</div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['relevance', 'Relevancia'],
                  ['rating', 'Rating'],
                  ['time', 'Tiempo'],
                  ['delivery', 'Envío'],
                ] as const
              ).map(([v, l]) => (
                <Chip key={v} selected={sort === v} onClick={() => setSort(v)}>
                  {l}
                </Chip>
              ))}
            </div>
          </div>
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
            Aplicar
          </Button>
        </div>
      </Sheet>
    </div>
  )
}
