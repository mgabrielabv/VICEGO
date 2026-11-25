import { useState } from 'react'
import { BrandLogo, Loader } from '../../shared/brand'
import { Button, Card, Chip, Sheet, Skeleton, Tabs, ToastViewport, type ToastItem } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'
import { useAppSwitch } from '../switch/useAppSwitch'

const palette = [
  ['--vice-pink', '#FF2E93'],
  ['--vice-cyan', '#00E5FF'],
  ['--vice-orange', '#FF8A3D'],
  ['--vice-yellow', '#FFD23F'],
  ['--vice-violet', '#2B0A4A'],
  ['--vice-bg', '#0B0614'],
  ['--vice-text', '#F5F0FF'],
  ['--vice-muted', '#A89CC4'],
  ['--vice-success', '#2BFFB0'],
  ['--vice-danger', '#FF4D6D'],
]

function LogoGuided({ variant, size }: { variant: 'go' | 'rides'; size: number }) {
  const height = Math.round(size * (160 / 480))
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs text-vice-muted">{size}px</span>
      <div
        className="relative flex items-center justify-center border border-white/10 rounded-input bg-black/10"
        style={{ width: size, height }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px bg-vice-cyan/50" aria-hidden="true" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-vice-cyan/50" aria-hidden="true" />
        <BrandLogo variant={variant} animated={size === 240} interactive={size >= 240} size={size} />
      </div>
    </div>
  )
}

export default function Styleguide() {
  const [tab, setTab] = useState('uno')
  const [sheet, setSheet] = useState(false)
  const [chip, setChip] = useState('a')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const push = (message: string, tone?: ToastItem['tone']) =>
    setToasts((t) => [...t, { id: crypto.randomUUID(), message, tone }])
  const { switchTo } = useAppSwitch()
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)

  return (
    <div className="min-h-screen p-6 md:p-10 space-y-10 max-w-6xl mx-auto">
      <header>
        <h1 className="font-display text-3xl text-vice-text">Styleguide</h1>
        <p className="text-vice-muted">Validación visual — Rediseño</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-xl text-vice-pink">Paleta</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {palette.map(([name, val]) => (
            <div key={name} className="glass rounded-card p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-input border border-white/20" style={{ background: val }} />
              <div>
                <div className="text-xs text-vice-text">{name}</div>
                <div className="text-xs text-vice-muted">{val}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-xl text-vice-cyan">Logos</h2>
        <p className="text-sm text-vice-muted">Contenedores con líneas guía de centro (horizontal y vertical) en 120px, 240px y 480px.</p>
        <Card className="p-6 space-y-4 overflow-x-auto">
          <h3 className="font-display text-lg text-vice-text">ViceGO</h3>
          <div className="flex flex-wrap items-end gap-6">
            <LogoGuided variant="go" size={120} />
            <LogoGuided variant="go" size={240} />
            <LogoGuided variant="go" size={480} />
          </div>
        </Card>
        <Card className="p-6 space-y-4 overflow-x-auto">
          <h3 className="font-display text-lg text-vice-text">ViceRides</h3>
          <div className="flex flex-wrap items-end gap-6">
            <LogoGuided variant="rides" size={120} />
            <LogoGuided variant="rides" size={240} />
            <LogoGuided variant="rides" size={480} />
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl text-vice-orange">Transición entre apps</h2>
        <Card className="p-5 space-y-4">
          <p className="text-sm text-vice-muted">Demo del cambio de app (Go ⇄ Rides) con secuencia salir/switcher/entrar y mini-splash. Con reduced-motion se usa crossfade.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => switchTo({ to: 'rides' })}>Probar Go → Rides</Button>
            <Button variant="secondary" onClick={() => switchTo({ to: 'go' })}>Probar Rides → Go</Button>
            <Button variant="ghost" onClick={() => setLiveActivity({ app: 'go', message: 'Tu pedido llega en 12 min', to: '/go/orders' })}>Simular pedido activo</Button>
            <Button variant="ghost" onClick={() => setLiveActivity({ app: 'rides', message: 'Tu conductor llega en 3 min', to: '/rides' })}>Simular viaje activo</Button>
            <Button variant="ghost" onClick={() => setLiveActivity(null)}>Limpiar actividad</Button>
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl text-vice-orange">Loaders</h2>
        <Card className="flex flex-wrap gap-8 items-center justify-center p-8">
          <Loader variant="food" />
          <Loader variant="ride" />
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl text-vice-yellow">Componentes UI</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="space-y-3">
            <h3 className="font-display text-vice-text">Buttons</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="primary" loading>Loading</Button>
            </div>
          </Card>
          <Card className="space-y-3">
            <h3 className="font-display text-vice-text">Chips & Tabs</h3>
            <div className="flex gap-2 flex-wrap">
              {['a', 'b', 'c'].map((c) => (
                <Chip key={c} selected={chip === c} onClick={() => setChip(c)}>Chip {c.toUpperCase()}</Chip>
              ))}
            </div>
            <Tabs tabs={[{ id: 'uno', label: 'Uno' }, { id: 'dos', label: 'Dos' }, { id: 'tres', label: 'Tres' }]} active={tab} onChange={setTab} />
          </Card>
          <Card className="space-y-3">
            <h3 className="font-display text-vice-text">Skeleton & Toast</h3>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" onClick={() => push('Nueva versión disponible → Actualizar', 'info')}>Toast info</Button>
              <Button size="sm" variant="secondary" onClick={() => push('Pedido confirmado', 'success')}>Éxito</Button>
              <Button size="sm" variant="ghost" onClick={() => push('Algo salió mal', 'error')}>Error</Button>
            </div>
          </Card>
          <Card className="space-y-3">
            <h3 className="font-display text-vice-text">Sheet</h3>
            <Button onClick={() => setSheet(true)}>Abrir Sheet</Button>
            <Sheet open={sheet} onClose={() => setSheet(false)} title="Demo Sheet">
              <p className="text-vice-muted">Bottom sheet en móvil, panel lateral en escritorio. Cierra con Esc o clic fuera.</p>
            </Sheet>
          </Card>
        </div>
      </section>

      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  )
}
