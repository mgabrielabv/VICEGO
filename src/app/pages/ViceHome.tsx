import { motion } from 'framer-motion'
import { ArrowRight, Bell, MapPin, ReceiptText } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import logoGo from '../../assets/brand/logo_vicego.png'
import logoRides from '../../assets/brand/logo_vicerides.png'
import logoVice from '../../assets/brand/logo_vice.png'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { applyViceMeta } from '../../shared/lib/motion'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { useRidesStore } from '../../features/viceRides/store'
import { useAppSwitch } from '../switch/useAppSwitch'

/** Illustrated ViceGO scene — sunset, coastline and palms. */
function GoScene() {
  return (
    <svg viewBox="0 0 320 160" className="h-full w-full object-cover" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="vice-go-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE3EF" />
          <stop offset="55%" stopColor="#FFD3CB" />
          <stop offset="100%" stopColor="#BFF7F3" />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill="url(#vice-go-sky)" />
      <circle cx="236" cy="70" r="34" fill="#FF8A3D" opacity="0.55" />
      <circle cx="236" cy="70" r="22" fill="#FFD23F" opacity="0.85" />
      <g stroke="#FF3D91" strokeWidth="2" strokeLinecap="round" opacity="0.5">
        <line x1="196" y1="86" x2="276" y2="86" />
        <line x1="206" y1="96" x2="266" y2="96" />
        <line x1="216" y1="106" x2="256" y2="106" />
      </g>
      <path d="M0 118 C60 108 96 128 150 118 C206 108 250 130 320 116 L320 160 L0 160 Z" fill="#28D8D0" opacity="0.5" />
      <path d="M0 132 C70 124 110 140 168 132 C230 124 268 142 320 132 L320 160 L0 160 Z" fill="#17B7B0" opacity="0.45" />
      <g fill="#171323">
        <rect x="24" y="92" width="14" height="42" rx="2" opacity="0.16" />
        <rect x="44" y="104" width="10" height="30" rx="2" opacity="0.16" />
        <rect x="58" y="86" width="18" height="48" rx="2" opacity="0.16" />
      </g>
      <g fill="none" stroke="#171323" strokeWidth="3" strokeLinecap="round" opacity="0.28">
        <path d="M286 160 C282 132 274 118 262 106" />
        <path d="M286 160 C296 134 306 122 318 112" />
        <path d="M286 160 C286 138 288 122 292 108" />
      </g>
    </svg>
  )
}

/** Illustrated ViceRides scene — night road to the horizon. */
function RidesScene() {
  return (
    <svg viewBox="0 0 320 160" className="h-full w-full object-cover" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="vice-rides-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090817" />
          <stop offset="62%" stopColor="#2B0A4A" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="vice-rides-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#171323" />
          <stop offset="100%" stopColor="#2A2140" />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill="url(#vice-rides-sky)" />
      <circle cx="160" cy="104" r="42" fill="#E65AAE" opacity="0.5" />
      <circle cx="160" cy="104" r="32" fill="#A855F7" opacity="0.65" />
      <g stroke="#E65AAE" strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <line x1="124" y1="112" x2="196" y2="112" />
        <line x1="132" y1="120" x2="188" y2="120" />
        <line x1="140" y1="128" x2="180" y2="128" />
      </g>
      <path d="M0 160 L128 104 L192 104 L320 160 Z" fill="url(#vice-rides-road)" />
      <g stroke="#A855F7" strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <line x1="160" y1="108" x2="160" y2="160" />
        <line x1="146" y1="114" x2="96" y2="160" />
        <line x1="174" y1="114" x2="224" y2="160" />
      </g>
      <g stroke="#28D8D0" strokeWidth="1.5" opacity="0.35">
        <line x1="0" y1="140" x2="320" y2="140" />
        <line x1="0" y1="152" x2="320" y2="152" />
      </g>
      <g fill="none" stroke="#090817" strokeWidth="4" strokeLinecap="round">
        <path d="M20 160 C18 128 10 116 -2 104" />
        <path d="M20 160 C30 132 42 120 56 108" />
        <path d="M300 160 C298 128 290 114 280 104" />
        <path d="M300 160 C308 134 316 124 326 116" />
      </g>
    </svg>
  )
}

export default function ViceHome() {
  const reduced = useReducedMotion()
  const { switchTo } = useAppSwitch()
  const user = useSessionStore((s) => s.user)
  const liveActivity = useAppStore((s) => s.liveActivity)
  const activeTrip = useRidesStore((s) => s.activeTrip)

  useEffect(() => {
    applyViceMeta()
    const root = document.documentElement
    const body = document.body
    const previousRoot = root.style.backgroundColor
    const previousBody = body.style.backgroundColor
    // Keep overscroll and the browser chrome on-brand while the VICE home is open.
    root.style.backgroundColor = '#090817'
    body.style.backgroundColor = '#090817'
    return () => {
      root.style.backgroundColor = previousRoot
      body.style.backgroundColor = previousBody
    }
  }, [])

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? 'VICE'
  const initials = (user?.name ?? 'VICE')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const hasLive = Boolean(liveActivity || activeTrip)

  const enter = (delay: number) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.15 } }
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: 'easeOut' as const },
        }

  return (
    <div data-vice-home className="relative min-h-screen overflow-hidden bg-[#090817] text-[#faf8f7]">
      {/* Ambient Vice City glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-[#FF3D91]/20 blur-[100px]" />
        <div className="absolute -right-24 top-16 h-72 w-72 rounded-full bg-[#7C3AED]/25 blur-[100px]" />
        <div className="absolute bottom-0 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#28D8D0]/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(255,255,255,0.06),transparent_55%)]" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-between gap-8 px-6 pb-8 pt-6 md:max-w-4xl md:gap-10 md:px-10 md:pb-12 md:pt-10">
        {/* Header */}
        <header className="flex items-center justify-between gap-4">
          <img src={logoVice} alt="VICE" className="h-7 w-auto object-contain md:h-8" />
          <Link
            to="/profile"
            className="group flex items-center gap-2 rounded-full border border-white/10 bg-[#171323]/80 py-1 pl-1 pr-3 text-sm text-white/85 transition-colors hover:border-[#A855F7]/60 hover:text-white"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#FF3D91] to-[#7C3AED] text-[11px] font-semibold text-white">
              {initials || 'V'}
            </span>
            <span className="max-w-[8rem] truncate font-medium">{firstName}</span>
            <ArrowRight size={14} className="text-white/40 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </header>

        {/* Welcome */}
        <motion.section {...enter(0.04)} className="flex flex-col gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#28D8D0]">Ecosistema VICE</p>
          <h1 className="font-display text-4xl leading-[1.05] text-[#faf8f7] md:text-5xl">Bienvenido a VICE.</h1>
          <p className="max-w-md text-sm leading-relaxed text-[#b8b2cc] md:text-base">
            Comida, compras y movilidad urbana en una sola experiencia diseñada para disfrutar de Vice City.
          </p>
        </motion.section>

        {/* Dual service panels */}
        <main className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-2 md:items-stretch">
          <motion.button
            {...enter(0.12)}
            type="button"
            onClick={() => switchTo({ to: 'go', targetPath: '/go' })}
            aria-label="Abrir ViceGO, delivery y compras"
            whileHover={reduced ? undefined : { y: -4 }}
            whileTap={reduced ? undefined : { scale: 0.985 }}
            className="group relative flex min-h-[240px] flex-col overflow-hidden rounded-[26px] bg-[#FAF8F7] text-left text-[#171323] shadow-[0_18px_40px_rgba(5,4,14,0.35)] transition-shadow duration-300 hover:shadow-[0_26px_60px_rgba(5,4,14,0.45)]"
          >
            <div className="relative h-36 w-full overflow-hidden md:h-44">
              <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                <GoScene />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F7] via-transparent to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#FF3D91] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                Delivery &amp; Compras
              </span>
            </div>
            <div className="flex flex-1 items-end justify-between gap-4 p-5 pt-2">
              <div className="flex flex-col gap-1.5">
                <img src={logoGo} alt="ViceGO" className="h-8 w-auto self-start object-contain" />
                <p className="text-sm leading-snug text-[#5b5568]">Todo lo que se te antoja, hasta tu puerta.</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FF3D91] text-white shadow-[0_8px_20px_rgba(255,61,145,0.35)] transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight size={19} aria-hidden="true" />
              </span>
            </div>
          </motion.button>

          <motion.button
            {...enter(0.18)}
            type="button"
            onClick={() => switchTo({ to: 'rides', targetPath: '/rides' })}
            aria-label="Abrir ViceRides, movilidad urbana"
            whileHover={reduced ? undefined : { y: -4 }}
            whileTap={reduced ? undefined : { scale: 0.985 }}
            className="group relative flex min-h-[240px] flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[#171323] text-left text-[#faf8f7] shadow-[0_18px_40px_rgba(5,4,14,0.45)] transition-shadow duration-300 hover:shadow-[0_26px_60px_rgba(5,4,14,0.55)]"
          >
            <div className="relative h-36 w-full overflow-hidden md:h-44">
              <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                <RidesScene />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#171323] via-transparent to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                Movilidad Urbana
              </span>
            </div>
            <div className="flex flex-1 items-end justify-between gap-4 p-5 pt-2">
              <div className="flex flex-col gap-1.5">
                <img src={logoRides} alt="ViceRides" className="h-8 w-auto self-start object-contain" />
                <p className="text-sm leading-snug text-[#b8b2cc]">La ciudad es tuya.</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#A855F7] text-white shadow-[0_8px_20px_rgba(168,85,247,0.4)] transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight size={19} aria-hidden="true" />
              </span>
            </div>
          </motion.button>
        </main>

        {/* Ecosystem shortcuts */}
        <motion.footer {...enter(0.24)} className="grid grid-cols-3 gap-2.5 pt-1">
          <Link
            to="/activity"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/5 bg-white/[0.04] py-3 text-[#c8c2da] transition-colors hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
          >
            <ReceiptText size={19} aria-hidden="true" />
            <span className="text-[11px] font-medium">Actividad</span>
          </Link>
          <Link
            to="/notifications"
            className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-white/5 bg-white/[0.04] py-3 text-[#c8c2da] transition-colors hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
          >
            {hasLive && (
              <span className="absolute right-6 top-2.5 h-2 w-2 rounded-full bg-[#FF3D91]" aria-hidden="true" />
            )}
            <Bell size={19} aria-hidden="true" />
            <span className="text-[11px] font-medium">Alertas</span>
          </Link>
          <Link
            to="/profile/addresses"
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/5 bg-white/[0.04] py-3 text-[#c8c2da] transition-colors hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
          >
            <MapPin size={19} aria-hidden="true" />
            <span className="text-[11px] font-medium">Direcciones</span>
          </Link>
        </motion.footer>
      </div>
    </div>
  )
}
