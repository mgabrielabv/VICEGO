import { useQuery } from '@tanstack/react-query'
import { Search, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Chip,
  CoachMarks,
  ErrorState,
  GoCoffeeIcon,
  GoFastFoodIcon,
  GoOffersIcon,
  InstallBanner,
  Skeleton,
  type CoachStep,
} from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import type { Restaurant } from '../../../features/vicego/types'

const steps: CoachStep[] = [
  { selector: '#go-hero', title: 'ViceGO', body: 'Explora restaurantes y pide tu comida favorita.' },
  { selector: '#go-search-entry', title: 'Buscar', body: 'Encuentra platos y lugares cerca de ti.' },
]

const categories = [
  { id: 'Pizza', label: 'Pizza', Icon: GoFastFoodIcon },
  { id: 'Burgers', label: 'Burgers', Icon: GoFastFoodIcon },
  { id: 'Sushi', label: 'Sushi', Icon: GoFastFoodIcon },
  { id: 'Tacos', label: 'Tacos', Icon: GoFastFoodIcon },
  { id: 'Postres', label: 'Postres', Icon: GoCoffeeIcon },
]

function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link
      to={`/go/restaurant/${r.id}`}
      className="group block min-w-[260px] overflow-hidden rounded-[20px] border border-app-border bg-app-surface shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
    >
      <div className="h-36 w-full bg-app-elevated bg-cover bg-center" style={{ backgroundImage: `url(${r.cover})` }} />
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="truncate font-display text-lg tracking-[0.02em] text-app-text">{r.name}</h3>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-app-text">
            <Star size={13} className="text-app-accent" aria-hidden="true" /> {r.rating}
          </span>
        </div>
        <div className="text-xs uppercase tracking-[0.08em] text-app-muted">{r.cuisine.join(' · ')}</div>
        <div className="flex items-center justify-between text-sm text-app-text">
          <span>
            {r.etaMin}-{r.etaMax} min
          </span>
          <span className="text-app-muted">{r.deliveryFee === 0 ? 'Envío gratis' : `Envío ${formatMoney(r.deliveryFee)}`}</span>
        </div>
      </div>
    </Link>
  )
}

export default function GoHome() {
  const navigate = useNavigate()
  const [cat, setCat] = useState<string | null>(null)
  const [coach, setCoach] = useState(() => !localStorage.getItem('vice-coach-go'))

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['restaurants', 'home'],
    queryFn: async () => {
      const res = await fetch('/api/restaurants')
      if (!res.ok) throw new Error('Error')
      return (await res.json()) as { items: Restaurant[] }
    },
  })

  const items = useMemo(() => data?.items ?? [], [data])
  const filtered = useMemo(() => (cat ? items.filter((r) => r.cuisine.includes(cat)) : items), [items, cat])
  const promos = items.filter((r) => r.promo)
  const openNow = items.filter((r) => r.isOpen)
  const heroImage = items[0]?.cover

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 pt-4 md:px-8 md:pt-6">
        <InstallBanner />
      </div>

      <section
        id="go-hero"
        className="relative mx-4 mt-4 overflow-hidden rounded-[28px] border border-app-border bg-app-surface md:mx-8 md:mt-6"
      >
        <div className="grid min-h-[360px] md:min-h-[420px] md:grid-cols-[1.05fr_0.95fr]">
          <div className="relative order-2 flex flex-col justify-center gap-6 p-6 md:order-1 md:p-10 lg:p-14">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">ViceGO · Comida a domicilio</p>
            <h1 className="max-w-xl font-display text-4xl leading-[0.95] tracking-[0.02em] text-app-text md:text-5xl lg:text-6xl">
              Lo que se te antoja, llega caliente.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-app-muted md:text-base">
              Descubre restaurantes locales en Vice City, pide en minutos y sigue tu pedido.
            </p>
            <div className="space-y-4">
              <button
                id="go-search-entry"
                type="button"
                onClick={() => navigate('/go/search')}
                className="group flex w-full max-w-xl items-center gap-3 rounded-[20px] border border-app-border bg-app-bg px-4 py-3 text-left shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
              >
                <Search className="text-app-muted transition-colors group-hover:text-app-text" size={18} aria-hidden="true" />
                <span className="text-sm text-app-muted">Buscar comida o restaurantes</span>
              </button>
              <div className="flex flex-wrap gap-2">
                {categories.map(({ id, label, Icon }) => (
                  <Chip key={id} selected={cat === id} onClick={() => setCat(cat === id ? null : id)}>
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className="text-app-muted" size={14} />
                      {label}
                    </span>
                  </Chip>
                ))}
              </div>
            </div>
          </div>
          <div className="order-1 relative min-h-[260px] md:order-2 md:min-h-full">
            {heroImage ? (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${heroImage})` }}
                aria-hidden="true"
              />
            ) : (
              <div className="absolute inset-0 bg-app-elevated" aria-hidden="true" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-app-bg/70 via-app-bg/10 to-transparent md:bg-gradient-to-l md:from-app-bg/60 md:via-transparent md:to-transparent" aria-hidden="true" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 md:px-8 md:py-12">
        {isError && (
          <ErrorState
            title="No pudimos cargar los restaurantes"
            message="Revisa tu conexión e inténtalo de nuevo."
            onRetry={() => void refetch()}
          />
        )}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Cerca de ti</h2>
            <Link to="/go/search" className="text-sm text-app-muted transition-colors hover:text-app-text">
              Ver todo
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-[20px]" />
              ))}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
              {(cat ? filtered : items).slice(0, 8).map((r) => (
                <div key={r.id} className="snap-start">
                  <RestaurantCard r={r} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Los más pedidos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-[20px]" />)
              : [...items]
                  .sort((a, b) => b.rating - a.rating)
                  .slice(0, 6)
                  .map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <GoOffersIcon className="text-app-accent" size={20} />
            <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Promociones</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {promos.map((r) => (
              <Link
                key={r.id}
                to={`/go/restaurant/${r.id}`}
                className="min-w-[280px] rounded-[20px] border border-app-border bg-app-surface p-5 transition-colors hover:border-app-border-strong"
              >
                <div className="text-xs font-medium uppercase tracking-[0.14em] text-app-accent">{r.promo}</div>
                <div className="mt-2 font-display text-lg tracking-[0.02em] text-app-text">{r.name}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.08em] text-app-muted">{r.cuisine.join(' · ')}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Abiertos ahora</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {openNow.slice(0, 6).map((r) => (
              <RestaurantCard key={r.id} r={r} />
            ))}
          </div>
        </section>
      </div>

      <CoachMarks
        steps={steps}
        open={coach}
        onClose={() => {
          setCoach(false)
          localStorage.setItem('vice-coach-go', '1')
        }}
      />
    </div>
  )
}
