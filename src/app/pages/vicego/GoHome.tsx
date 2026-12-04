import { useMutation, useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  ChevronDown,
  Coffee,
  Drumstick,
  Fish,
  IceCreamCone,
  MapPin,
  Pizza,
  Salad,
  Search,
  Sandwich,
  Star,
  UtensilsCrossed,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  CoachMarks,
  DualPrice,
  EmptyState,
  ErrorState,
  GoOffersIcon,
  Skeleton,
  type CoachStep,
} from '../../../shared/ui'
import { bootstrapCatalog, fetchCommerces } from '../../../shared/api/delivery'
import { useRidesStore } from '../../../features/viceRides/store'
import { getSessionFirstName, useSessionStore } from '../../../shared/stores/sessionStore'
import type { Restaurant } from '../../../features/vicego/types'

const steps: CoachStep[] = [
  { selector: '#go-hero', title: 'ViceGO', body: 'Explora restaurantes y pide tu comida favorita.' },
  { selector: '#go-search-entry', title: 'Buscar', body: 'Encuentra platos y lugares cerca de ti.' },
]

const categories = [
  { id: null, label: 'Restaurantes', Icon: UtensilsCrossed },
  { id: 'Burgers', label: 'Hamburguesas', Icon: Sandwich },
  { id: 'Pizza', label: 'Pizza', Icon: Pizza },
  { id: 'Sushi', label: 'Sushi', Icon: Fish },
  { id: 'Pollo frito', label: 'Pollo', Icon: Drumstick },
  { id: 'Postres', label: 'Postres', Icon: IceCreamCone },
  { id: 'Café', label: 'Café', Icon: Coffee },
  { id: 'Saludable', label: 'Saludable', Icon: Salad },
] as const

function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Buenos días'
  if (hour >= 12 && hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function coverStyle(r: Restaurant) {
  return { backgroundImage: `url(${r.cover})` }
}

function FavoriteCard({ r }: { r: Restaurant }) {
  return (
    <Link
      to={`/go/restaurant/${r.id}`}
      className="group w-64 shrink-0 overflow-hidden rounded-card border border-app-border bg-app-surface shadow-card transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
    >
      <div className="relative h-32 bg-app-elevated bg-cover bg-center" style={coverStyle(r)}>
        <span className="absolute left-3 top-3 rounded-full bg-app-accent px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
          {r.promo ?? 'Favorito local'}
        </span>
        {!r.isOpen && (
          <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
            Cerrado
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-display text-lg tracking-[0.02em] text-app-text">{r.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums text-app-text">
            <Star size={14} className="text-app-accent" aria-hidden="true" /> {r.rating}
          </span>
        </div>
        <p className="truncate text-xs text-app-muted">
          {r.cuisine.join(' · ')} · {r.etaMin}-{r.etaMax} min ·{' '}
          {r.deliveryFee === 0 ? 'Envío gratis' : <><span>Envío </span><DualPrice value={r.deliveryFee} inline /></>}
        </p>
      </div>
    </Link>
  )
}

function NearbyRow({ r }: { r: Restaurant }) {
  return (
    <Link
      to={`/go/restaurant/${r.id}`}
      className="flex items-center gap-4 rounded-card border border-app-border bg-app-surface p-3 shadow-card transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
    >
      <div
        className="h-20 w-20 shrink-0 rounded-input bg-app-elevated bg-cover bg-center"
        style={coverStyle(r)}
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-display text-base tracking-[0.02em] text-app-text">{r.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums text-app-text">
            <Star size={12} className="text-app-accent" aria-hidden="true" /> {r.rating}
          </span>
        </div>
        <p className="truncate text-xs text-app-muted">{r.cuisine.join(' · ')}</p>
        <div className="flex items-center gap-2 text-xs tabular-nums text-app-muted">
          <span>
            {r.etaMin}-{r.etaMax} min
          </span>
          <span aria-hidden="true">•</span>
          <span>
            {r.deliveryFee === 0 ? 'Envío gratis' : <><span>Envío </span><DualPrice value={r.deliveryFee} inline /></>}
          </span>
        </div>
      </div>
    </Link>
  )
}

function PopularCard({ r }: { r: Restaurant }) {
  return (
    <Link
      to={`/go/restaurant/${r.id}`}
      className="flex flex-col overflow-hidden rounded-card border border-app-border bg-app-surface shadow-card transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
    >
      <div className="h-28 w-full bg-app-elevated bg-cover bg-center" style={coverStyle(r)} aria-hidden="true" />
      <div className="space-y-1 p-3.5">
        <h3 className="truncate font-display text-base tracking-[0.02em] text-app-text">{r.name}</h3>
        <p className="truncate text-xs tabular-nums text-app-muted">
          {r.cuisine[0]} · {r.etaMin} min ·{' '}
          {r.deliveryFee === 0 ? 'Gratis' : <DualPrice value={r.deliveryFee} inline />}
        </p>
      </div>
    </Link>
  )
}

export default function GoHome() {
  const navigate = useNavigate()
  const [coach, setCoach] = useState(() => !localStorage.getItem('vice-coach-go'))
  const user = useSessionStore((s) => s.user)
  const savedPlaces = useRidesStore((s) => s.savedPlaces)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['commerces'],
    queryFn: () => fetchCommerces(100),
  })

  const canSeedCatalog = user?.profiles.some((profile) => profile.name === 'Superusuario') ?? false
  const seedCatalog = useMutation({
    mutationFn: bootstrapCatalog,
    onSuccess: () => void refetch(),
  })

  const items = useMemo(() => data ?? [], [data])
  const favorites = useMemo(() => items.filter((r) => r.promo).slice(0, 6), [items])
  const nearby = useMemo(() => items.filter((r) => r.etaMax <= 30).slice(0, 4), [items])
  const mostOrdered = useMemo(() => [...items].sort((a, b) => b.rating - a.rating).slice(0, 6), [items])
  const hero = items.find((r) => r.promo) ?? items[0]
  const firstName = getSessionFirstName(user)
  const greeting = getGreeting(new Date().getHours())
  const address = savedPlaces[0]?.line1 ?? 'Elige tu dirección'

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-md px-4 pb-2 pt-4 md:max-w-6xl md:px-8 md:pt-6">
        {/* Greeting & address selector */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-display text-2xl leading-tight tracking-[0.01em] text-app-text md:text-3xl">
              {greeting}{firstName ? `, ${firstName}` : ''}
            </h1>
            <Link
              to="/profile/addresses"
              className="inline-flex min-w-0 items-center gap-1 text-app-text transition-colors hover:text-app-accent"
            >
              <MapPin size={16} className="shrink-0 text-app-accent" aria-hidden="true" />
              <span className="truncate text-sm font-semibold">{address}</span>
              <ChevronDown size={14} className="shrink-0 text-app-muted" aria-hidden="true" />
            </Link>
          </div>
          <Link
            to="/go/orders"
            className="hidden shrink-0 rounded-full border border-app-border bg-app-surface px-3 py-1.5 text-xs font-medium text-app-muted transition-colors hover:text-app-text md:inline-flex"
          >
            Mis pedidos
          </Link>
        </header>

        {/* Search entry */}
        <button
          id="go-search-entry"
          type="button"
          onClick={() => navigate('/go/search')}
          className="mt-4 flex w-full items-center gap-3 rounded-full border border-app-border bg-app-surface px-5 py-3.5 text-left shadow-card transition-colors hover:border-app-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent/35"
        >
          <Search size={19} className="text-app-accent" aria-hidden="true" />
          <span className="text-sm text-app-muted">¿Qué se te antoja hoy?</span>
        </button>
      </div>

      <main className="mx-auto flex max-w-md flex-col gap-8 px-4 py-6 md:max-w-6xl md:gap-12 md:px-8 md:py-8">
        {/* Promotional hero */}
        <section id="go-hero" className="space-y-3">
          {hero ? (
            <div className="relative flex min-h-[168px] items-end overflow-hidden rounded-card border border-app-border bg-app-elevated shadow-card">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={coverStyle(hero)}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent" aria-hidden="true" />
              <div className="relative z-10 flex max-w-[78%] flex-col items-start gap-2.5 p-6">
                <span className="rounded-full bg-app-accent px-2.5 py-1 text-[11px] font-semibold text-white">
                  Sunset Hour · 25% OFF
                </span>
                <h2 className="font-display text-2xl leading-tight text-white md:text-3xl">
                  Combos de atardecer en {hero.name}
                </h2>
                <Link
                  to={`/go/restaurant/${hero.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#171323] transition-colors hover:bg-white/90"
                >
                  Pedir ahora
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <Skeleton className="h-[168px] rounded-card" />
          )}

          {/* Categories */}
          <div className="grid grid-cols-4 gap-2">
            {categories.map(({ id, label, Icon }) => (
              <Link
                key={label}
                to={id ? `/go/search?cuisine=${encodeURIComponent(id)}` : '/go/search'}
                className="flex flex-col items-center gap-1.5 rounded-input border border-app-border bg-app-surface p-2 text-center shadow-card transition-colors hover:border-app-accent/40 hover:bg-app-accent/5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-app-accent/10 text-app-accent">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="w-full truncate text-[11px] font-medium text-app-text">{label}</span>
              </Link>
            ))}
          </div>
        </section>

        {isError && (
          <ErrorState
            title="No pudimos cargar los comercios"
            message="Revisa tu conexión e inténtalo de nuevo."
            onRetry={() => void refetch()}
          />
        )}

        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            title="Aún no hay comercios activos"
            description={
              canSeedCatalog
                ? 'El catálogo vive en MongoDB. Como Superusuario puedes cargar los comercios demo.'
                : 'El catálogo está vacío. Pide a un administrador que registre comercios.'
            }
            action={
              canSeedCatalog ? (
                <Button loading={seedCatalog.isPending} onClick={() => seedCatalog.mutate()}>
                  Cargar catálogo demo
                </Button>
              ) : undefined
            }
          />
        )}

        {seedCatalog.isError && (
          <ErrorState
            title="No se pudo cargar el catálogo"
            message="Solo un Superusuario puede crear comercios. Verifica tu sesión."
            onRetry={() => seedCatalog.mutate()}
          />
        )}

        {items.length > 0 && (
          <>
            {/* Favorites */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Favoritos de la ciudad</h2>
                <Link to="/go/search" className="shrink-0 text-sm font-medium text-app-accent transition-colors hover:text-app-accent/80">
                  Ver todo
                </Link>
              </div>
              {isLoading ? (
                <div className="flex gap-3 overflow-hidden">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-56 w-64 shrink-0 rounded-card" />
                  ))}
                </div>
              ) : (
                <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                  {(favorites.length > 0 ? favorites : items.slice(0, 4)).map((r) => (
                    <div key={r.id} className="snap-start">
                      <FavoriteCard r={r} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Nearby */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Cerca de ti</h2>
                <span className="shrink-0 text-xs font-medium text-app-muted">Menos de 30 min</span>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 rounded-card" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(nearby.length > 0 ? nearby : items.slice(0, 4)).map((r) => (
                    <NearbyRow key={r.id} r={r} />
                  ))}
                </div>
              )}
            </section>

            {/* Most ordered */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <GoOffersIcon className="text-app-accent" size={20} />
                <h2 className="font-display text-xl tracking-[0.02em] text-app-text md:text-2xl">Los más pedidos</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-card" />)
                  : mostOrdered.map((r) => <PopularCard key={r.id} r={r} />)}
              </div>
            </section>
          </>
        )}
      </main>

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
