import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { IceCream, Pizza, Sandwich, Search, Star, UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Chip, CoachMarks, InstallBanner, Skeleton, type CoachStep } from '../../../shared/ui'
import { useReducedMotion } from '../../../shared/hooks/useReducedMotion'
import { formatMoney } from '../../../shared/lib/format'
import type { Restaurant } from '../../../features/vicego/types'

const steps: CoachStep[] = [
  { selector: '#go-hero', title: 'ViceGO', body: 'Explora restaurantes y pide tu comida favorita.' },
  { selector: '#go-search', title: 'Buscar', body: 'Encuentra platos y lugares cerca de ti.' },
]

const categories = [
  { id: 'Pizza', label: 'Pizza', icon: Pizza },
  { id: 'Burgers', label: 'Burgers', icon: Sandwich },
  { id: 'Sushi', label: 'Sushi', icon: UtensilsCrossed },
  { id: 'Tacos', label: 'Tacos', icon: UtensilsCrossed },
  { id: 'Postres', label: 'Postres', icon: IceCream },
]

function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link to={`/go/restaurant/${r.id}`} className="glass rounded-card overflow-hidden border border-white/10 hover:bg-white/5 transition-colors block min-w-[240px]">
      <div className="h-28 w-full" style={{ background: `center/cover url(${r.cover})` }} />
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-vice-text truncate">{r.name}</h3>
          <span className="text-xs text-vice-yellow inline-flex items-center gap-1"><Star size={12} /> {r.rating}</span>
        </div>
        <div className="text-xs text-vice-muted">{r.cuisine.join(', ')} · {r.etaMin}-{r.etaMax} min</div>
        <div className="text-xs text-vice-text/90">{r.deliveryFee === 0 ? 'Envío gratis' : `Envío ${formatMoney(r.deliveryFee)}`}</div>
      </div>
    </Link>
  )
}

export default function GoHome() {
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const [cat, setCat] = useState<string | null>(null)
  const [coach, setCoach] = useState(() => !localStorage.getItem('vice-coach-go'))

  const { data, isLoading } = useQuery({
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

  return (
    <div className="min-h-full">
      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-3"><InstallBanner /></div>

      <section id="go-hero" className="relative overflow-hidden mx-4 md:mx-8 mt-4 rounded-card border border-white/10" style={{ background: 'linear-gradient(180deg, #2B0A4A 0%, #FF2E93 50%, #FF8A3D 78%, #FFD23F 100%)', minHeight: 320 }}>
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[38%] pointer-events-none" aria-hidden="true">
          <svg width="320" height="160" viewBox="0 0 320 160" className="opacity-90">
            <defs>
              <linearGradient id="go-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFD23F" /><stop offset="55%" stopColor="#FF8A3D" /><stop offset="100%" stopColor="#FF2E93" /></linearGradient>
              <mask id="go-sun-stripes"><rect x="0" y="0" width="320" height="160" fill="white" /><rect x="40" y="88" width="240" height="4" fill="black" /><rect x="52" y="98" width="216" height="5" fill="black" /><rect x="70" y="110" width="180" height="5" fill="black" /><rect x="95" y="122" width="130" height="4" fill="black" /></mask>
            </defs>
            <path d="M40 140 A120 120 0 0 1 280 140 Z" fill="url(#go-sun)" mask="url(#go-sun-stripes)" />
          </svg>
        </div>
        <svg className="absolute left-0 bottom-[28%] w-28 md:w-40 opacity-70" viewBox="0 0 120 180" aria-hidden="true"><path d="M70 180 C60 140, 30 110, 0 90 M70 180 C60 130, 50 90, 40 40 M70 180 C75 130, 90 90, 120 60" fill="none" stroke="#0B0614" strokeWidth="6" /><rect x="64" y="140" width="10" height="40" fill="#0B0614" rx="2" /></svg>
        <svg className="absolute right-0 bottom-[30%] w-24 md:w-32 opacity-60 scale-x-[-1]" viewBox="0 0 120 180" aria-hidden="true"><path d="M70 180 C60 140, 30 110, 0 90 M70 180 C60 130, 50 90, 40 40 M70 180 C75 130, 90 90, 120 60" fill="none" stroke="#0B0614" strokeWidth="6" /><rect x="64" y="140" width="10" height="40" fill="#0B0614" rx="2" /></svg>
        <div className="absolute inset-x-0 bottom-0 h-[42%] overflow-hidden pointer-events-none" aria-hidden="true">
          <motion.svg viewBox="0 0 800 200" preserveAspectRatio="none" className="w-full h-[200%] absolute bottom-0" animate={reduced ? undefined : { y: [0, 20, 0] }} transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: 'linear' }}>
            <rect width="800" height="200" fill="rgba(0,0,0,0.08)" />
            {Array.from({ length: 17 }).map((_, i) => <line key={`v-${i}`} x1={400} y1={0} x2={i * 50} y2={200} stroke="#FF2E93" strokeOpacity="0.35" strokeWidth="1" />)}
            {Array.from({ length: 10 }).map((_, i) => <line key={`h-${i}`} x1={0} y1={20 + i * 20} x2={800} y2={20 + i * 20} stroke="#00E5FF" strokeOpacity={0.12 + i * 0.02} strokeWidth="1" />)}
          </motion.svg>
        </div>
        <div className="relative z-10 p-6 md:p-10 flex flex-col items-center text-center gap-5">
          <h1 className="font-display text-3xl md:text-5xl text-[#FFE9F5] drop-shadow-[0_0_18px_rgba(255,46,147,0.6)]">¿Qué se te antoja?</h1>
          <button id="go-search" type="button" onClick={() => navigate('/go/search')} className="w-full max-w-xl relative text-left">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-vice-pink" size={18} aria-hidden="true" />
            <div className="w-full h-12 rounded-chip bg-[#0B0614]/55 backdrop-blur-md border border-vice-pink/50 pl-11 pr-4 flex items-center text-vice-muted/90 shadow-[0_0_0_1px_rgba(255,46,147,0.2),0_0_24px_rgba(255,46,147,0.35)]">Buscar comida o restaurantes...</div>
          </button>
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(({ id, label, icon: Icon }) => (
              <Chip key={id} selected={cat === id} onClick={() => setCat(cat === id ? null : id)}><span className="inline-flex items-center gap-1.5"><Icon size={14} aria-hidden="true" /> {label}</span></Chip>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <section className="space-y-3">
          <h2 className="font-display text-lg text-vice-text">Cerca de ti</h2>
          {isLoading ? <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-card" />)}</div> : (
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x">{(cat ? filtered : items).slice(0, 8).map((r) => <div key={r.id} className="snap-start"><RestaurantCard r={r} /></div>)}</div>
          )}
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-lg text-vice-text">Los más pedidos</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-card" />) : [...items].sort((a, b) => b.rating - a.rating).slice(0, 6).map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-lg text-vice-text">Promociones</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {promos.map((r) => (
              <Link key={r.id} to={`/go/restaurant/${r.id}`} className="min-w-[260px] glass rounded-card p-4 border border-vice-orange/30">
                <div className="text-vice-orange font-semibold">{r.promo}</div>
                <div className="text-vice-text mt-1">{r.name}</div>
                <div className="text-xs text-vice-muted mt-1">{r.cuisine.join(', ')}</div>
              </Link>
            ))}
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-lg text-vice-text">Abiertos ahora</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {openNow.slice(0, 6).map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </section>
      </div>

      <CoachMarks steps={steps} open={coach} onClose={() => { setCoach(false); localStorage.setItem('vice-coach-go', '1') }} />
    </div>
  )
}
