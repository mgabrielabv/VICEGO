import { motion } from 'framer-motion'
import { IceCream, Pizza, Sandwich, Search, UtensilsCrossed } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Chip, CoachMarks, InstallBanner, Skeleton, type CoachStep } from '../../shared/ui'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { useAppStore } from '../../shared/stores/appStore'

const steps: CoachStep[] = [
  { selector: '#go-hero', title: 'ViceGO', body: 'Explora restaurantes y pide tu comida favorita.' },
  { selector: '#go-search', title: 'Buscar', body: 'Encuentra platos y lugares cerca de ti.' },
]

const categories = [
  { id: 'pizza', label: 'Pizza', icon: Pizza },
  { id: 'burgers', label: 'Burgers', icon: Sandwich },
  { id: 'sushi', label: 'Sushi', icon: UtensilsCrossed },
  { id: 'tacos', label: 'Tacos', icon: UtensilsCrossed },
  { id: 'postres', label: 'Postres', icon: IceCream },
]

function SkeletonRow({ title }: { title: string }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg text-vice-text">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass rounded-card p-3 space-y-3 border border-white/10">
            <Skeleton className="h-28 w-full rounded-input" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </section>
  )
}

export default function GoHomePage() {
  const setLastProduct = useAppStore((s) => s.setLastProduct)
  const reduced = useReducedMotion()
  const [coach, setCoach] = useState(false)
  const [cat, setCat] = useState<string | null>(null)

  useEffect(() => {
    setLastProduct('go')
  }, [setLastProduct])

  useEffect(() => {
    const key = 'vice-coach-go'
    if (!localStorage.getItem(key)) {
      setCoach(true)
      localStorage.setItem(key, '1')
    }
  }, [])

  return (
    <div className="min-h-full">
      {/* Compact install bar */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-3">
        <InstallBanner />
      </div>

      {/* Hero */}
      <section
        id="go-hero"
        className="relative overflow-hidden mx-4 md:mx-8 mt-4 rounded-card border border-white/10"
        style={{
          background:
            'linear-gradient(180deg, #2B0A4A 0%, #FF2E93 50%, #FF8A3D 78%, #FFD23F 100%)',
          minHeight: 360,
        }}
      >
        {/* Sun semicircle with stripes */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[38%] pointer-events-none" aria-hidden="true">
          <svg width="320" height="160" viewBox="0 0 320 160" className="opacity-90">
            <defs>
              <linearGradient id="go-sun" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFD23F" />
                <stop offset="55%" stopColor="#FF8A3D" />
                <stop offset="100%" stopColor="#FF2E93" />
              </linearGradient>
              <mask id="go-sun-stripes">
                <rect x="0" y="0" width="320" height="160" fill="white" />
                <rect x="40" y="88" width="240" height="4" fill="black" />
                <rect x="52" y="98" width="216" height="5" fill="black" />
                <rect x="70" y="110" width="180" height="5" fill="black" />
                <rect x="95" y="122" width="130" height="4" fill="black" />
              </mask>
            </defs>
            <path d="M40 140 A120 120 0 0 1 280 140 Z" fill="url(#go-sun)" mask="url(#go-sun-stripes)" />
          </svg>
        </div>

        {/* Palm silhouettes edges */}
        <svg className="absolute left-0 bottom-[28%] w-28 md:w-40 opacity-70" viewBox="0 0 120 180" aria-hidden="true">
          <path d="M70 180 C60 140, 30 110, 0 90 M70 180 C60 130, 50 90, 40 40 M70 180 C75 130, 90 90, 120 60" fill="none" stroke="#0B0614" strokeWidth="6" />
          <rect x="64" y="140" width="10" height="40" fill="#0B0614" rx="2" />
        </svg>
        <svg className="absolute right-0 bottom-[30%] w-24 md:w-32 opacity-60 scale-x-[-1]" viewBox="0 0 120 180" aria-hidden="true">
          <path d="M70 180 C60 140, 30 110, 0 90 M70 180 C60 130, 50 90, 40 40 M70 180 C75 130, 90 90, 120 60" fill="none" stroke="#0B0614" strokeWidth="6" />
          <rect x="64" y="140" width="10" height="40" fill="#0B0614" rx="2" />
        </svg>

        {/* Synthwave grid */}
        <div className="absolute inset-x-0 bottom-0 h-[42%] overflow-hidden pointer-events-none" aria-hidden="true">
          <motion.svg
            viewBox="0 0 800 200"
            preserveAspectRatio="none"
            className="w-full h-[200%] absolute bottom-0"
            animate={reduced ? undefined : { y: [0, 20, 0] }}
            transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: 'linear' }}
          >
            <defs>
              <linearGradient id="grid-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF2E93" stopOpacity="0.0" />
                <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <rect width="800" height="200" fill="url(#grid-fade)" opacity="0.15" />
            {/* perspective verticals */}
            {Array.from({ length: 17 }).map((_, i) => {
              const x = i * 50
              return <line key={`v-${i}`} x1={400} y1={0} x2={x} y2={200} stroke="#FF2E93" strokeOpacity="0.35" strokeWidth="1" />
            })}
            {/* horizontals */}
            {Array.from({ length: 10 }).map((_, i) => {
              const y = 20 + i * 20
              return <line key={`h-${i}`} x1={0} y1={y} x2={800} y2={y} stroke="#00E5FF" strokeOpacity={0.12 + i * 0.02} strokeWidth="1" />
            })}
          </motion.svg>
        </div>

        {/* Content */}
        <div className="relative z-10 p-6 md:p-10 flex flex-col items-center text-center gap-5">
          <h1 className="font-display text-3xl md:text-5xl text-[#FFE9F5] drop-shadow-[0_0_18px_rgba(255,46,147,0.6)]">
            ¿Qué se te antoja?
          </h1>
          <div id="go-search" className="w-full max-w-xl relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-vice-pink" size={18} aria-hidden="true" />
            <input
              className="w-full h-12 rounded-chip bg-[#0B0614]/55 backdrop-blur-md border border-vice-pink/50 pl-11 pr-4 text-vice-text placeholder:text-vice-muted/80 shadow-[0_0_0_1px_rgba(255,46,147,0.2),0_0_24px_rgba(255,46,147,0.35)] focus:border-vice-cyan focus:shadow-[0_0_0_1px_rgba(0,229,255,0.3),0_0_26px_rgba(0,229,255,0.35)] outline-none transition"
              placeholder="Buscar comida o restaurantes..."
              aria-label="Buscar comida o restaurantes"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map(({ id, label, icon: Icon }) => (
              <Chip key={id} selected={cat === id} onClick={() => setCat(id)}>
                <span className="inline-flex items-center gap-1.5">
                  <Icon size={14} aria-hidden="true" /> {label}
                </span>
              </Chip>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        <SkeletonRow title="Cerca de ti" />
        <SkeletonRow title="Los más pedidos" />
      </div>

      <CoachMarks steps={steps} open={coach} onClose={() => setCoach(false)} />
    </div>
  )
}
