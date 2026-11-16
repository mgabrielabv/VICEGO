import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Chip, Sheet, Skeleton } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import type { Restaurant } from '../../../features/vicego/types'

const cuisines = ['Pizza', 'Burgers', 'Sushi', 'Tacos', 'Arepas', 'Pollo frito', 'Postres', 'Saludable', 'Café', 'Parrilla', 'Empanadas', 'Helados']

export default function GoSearch() {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [cuisine, setCuisine] = useState<string | null>(null)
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

  const params = useMemo(() => {
    const p = new URLSearchParams()
    if (debounced) p.set('q', debounced)
    if (cuisine) p.set('cuisine', cuisine)
    if (minRating) p.set('minRating', String(minRating))
    if (freeDelivery) p.set('freeDelivery', '1')
    if (maxEta < 99) p.set('maxEta', String(maxEta))
    if (sort !== 'relevance') p.set('sort', sort)
    return p.toString()
  }, [debounced, cuisine, minRating, freeDelivery, maxEta, sort])

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['restaurants', params],
    queryFn: async () => {
      const res = await fetch(`/api/restaurants?${params}`)
      if (!res.ok) throw new Error('Error al cargar')
      return (await res.json()) as { items: Restaurant[] }
    },
  })

  const items = data?.items ?? []

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-vice-muted" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full h-11 rounded-input bg-white/5 border border-white/15 pl-10 pr-4 text-vice-text" placeholder="Buscar comida o restaurantes..." aria-label="Buscar" />
        </div>
        <Button variant="secondary" onClick={() => setFiltersOpen(true)} aria-label="Filtros"><SlidersHorizontal size={18} /></Button>
      </div>

      {!q && recent.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-vice-muted">Búsquedas recientes</div>
          <div className="flex flex-wrap gap-2">{recent.map((r) => <Chip key={r} onClick={() => setQ(r)}>{r}</Chip>)}</div>
        </div>
      )}

      {isLoading && <div className="grid gap-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>}
      {error && <Card className="p-4 space-y-2"><p className="text-vice-danger">No pudimos cargar los resultados.</p><Button size="sm" onClick={() => refetch()}>Reintentar</Button></Card>}
      {!isLoading && !error && items.length === 0 && (
        <Card className="p-6 text-center space-y-2">
          <div className="text-3xl">🔎</div>
          <h2 className="font-display text-lg text-vice-text">No encontramos nada</h2>
          <p className="text-vice-muted">Prueba con otra cosa o ajusta los filtros.</p>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-3">
        {items.map((r) => (
          <Link key={r.id} to={`/go/restaurant/${r.id}`} className="glass rounded-card p-3 flex gap-3 border border-white/10 hover:bg-white/5">
            <div className="w-20 h-20 rounded-input shrink-0" style={{ background: `center/cover url(${r.cover})` }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-vice-text truncate">{r.name}</h3><span className="text-xs text-vice-yellow inline-flex items-center gap-1"><Star size={12} />{r.rating}</span></div>
              <div className="text-xs text-vice-muted">{r.cuisine.join(', ')} · {r.etaMin}-{r.etaMax} min</div>
              <div className="text-xs mt-1">{r.deliveryFee === 0 ? <span className="text-vice-success">Envío gratis</span> : <span className="text-vice-text/90">Envío {formatMoney(r.deliveryFee)}</span>} {!r.isOpen && <span className="text-vice-danger ml-2">Cerrado</span>}</div>
            </div>
          </Link>
        ))}
      </div>

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtros">
        <div className="space-y-4">
          <div>
            <div className="text-sm text-vice-muted mb-2">Cocina</div>
            <div className="flex flex-wrap gap-2">{cuisines.map((c) => <Chip key={c} selected={cuisine === c} onClick={() => setCuisine(cuisine === c ? null : c)}>{c}</Chip>)}</div>
          </div>
          <div>
            <div className="text-sm text-vice-muted mb-2">Rating mínimo: {minRating || 'cualquiera'}</div>
            <input type="range" min={0} max={5} step={0.5} value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="w-full" />
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={freeDelivery} onChange={(e) => setFreeDelivery(e.target.checked)} /> Envío gratis</label>
          <div>
            <div className="text-sm text-vice-muted mb-2">Tiempo máximo: {maxEta > 60 ? 'cualquiera' : `${maxEta} min`}</div>
            <input type="range" min={20} max={70} step={5} value={maxEta} onChange={(e) => setMaxEta(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <div className="text-sm text-vice-muted mb-2">Ordenar por</div>
            <div className="flex flex-wrap gap-2">
              {([['relevance', 'Relevancia'], ['rating', 'Rating'], ['time', 'Tiempo'], ['delivery', 'Envío']] as const).map(([v, l]) => <Chip key={v} selected={sort === v} onClick={() => setSort(v)}>{l}</Chip>)}
            </div>
          </div>
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>Aplicar</Button>
        </div>
      </Sheet>
    </div>
  )
}
