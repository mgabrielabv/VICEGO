import { useState } from 'react'
import { useAppStore } from '../../shared/stores/appStore'
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  GoCartIcon,
  GoPinIcon,
  Input,
  RidesCarIcon,
  RidesRouteIcon,
  Sheet,
  Skeleton,
  SuccessBurst,
  Tabs,
  ToastViewport,
  type ToastItem,
} from '../../shared/ui'
import { ProductMark } from '../shells/ProductMark'
import { useAppSwitch } from '../switch/useAppSwitch'

export default function Styleguide() {
  const [tab, setTab] = useState('uno')
  const [sheet, setSheet] = useState(false)
  const [chip, setChip] = useState('a')
  const [success, setSuccess] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const { switchTo } = useAppSwitch()
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)

  const push = (message: string, tone?: ToastItem['tone']) =>
    setToasts((items) => [...items, { id: crypto.randomUUID(), message, tone }])

  return (
    <div className="min-h-screen bg-app-bg px-5 py-10 text-app-text md:px-10">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-app-muted">Sistema visual</p>
          <h1 className="font-display text-3xl">VICE</h1>
          <p className="max-w-xl text-sm text-app-muted">
            Una base común, dos personalidades. Prueba los componentes y el cambio entre productos.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <div data-app="go" className="space-y-4 rounded-card border border-app-border bg-app-bg p-6">
            <div className="flex items-center justify-between">
              <ProductMark variant="go" />
              <Badge tone="accent">Delivery</Badge>
            </div>
            <p className="text-sm text-app-muted">Cálida, editorial, directa. Acento coral y superficies luminosas.</p>
            <Button size="sm" onClick={() => switchTo({ to: 'go' })}>Abrir ViceGO</Button>
          </div>
          <div data-app="rides" className="space-y-4 rounded-card border border-app-border bg-app-bg p-6">
            <div className="flex items-center justify-between">
              <ProductMark variant="rides" />
              <Badge tone="accent">Movilidad</Badge>
            </div>
            <p className="text-sm text-app-muted">Precisa, nocturna y sobria. Acento violeta y líneas limpias.</p>
            <Button size="sm" onClick={() => switchTo({ to: 'rides' })}>Abrir ViceRides</Button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl">Componentes</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-3 p-5">
              <h3 className="font-display">Botones y chips</h3>
              <div className="flex flex-wrap gap-2">
                <Button>Primario</Button>
                <Button variant="secondary">Secundario</Button>
                <Button variant="ghost">Ghost</Button>
                <Button loading>Cargando</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {['a', 'b', 'c'].map((value) => (
                  <Chip key={value} selected={chip === value} onClick={() => setChip(value)}>
                    Opción {value.toUpperCase()}
                  </Chip>
                ))}
              </div>
              <Tabs tabs={[{ id: 'uno', label: 'Uno' }, { id: 'dos', label: 'Dos' }]} active={tab} onChange={setTab} />
            </Card>

            <Card className="space-y-3 p-5">
              <h3 className="font-display">Formularios y estados</h3>
              <Input label="Dirección" placeholder="Av. Principal" leading={<GoPinIcon size={16} />} />
              <Skeleton className="h-12 w-full" />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => push('Pedido confirmado', 'success')}>Toast éxito</Button>
                <Button size="sm" variant="secondary" onClick={() => push('Revisa tu conexión', 'error')}>Toast error</Button>
                <Button size="sm" variant="ghost" onClick={() => setSuccess((v) => !v)}>Confirmación</Button>
              </div>
              <SuccessBurst open={success} label="Listo" />
            </Card>

            <Card className="space-y-3 p-5">
              <h3 className="font-display">Iconografía</h3>
              <div className="flex flex-wrap gap-5 text-app-accent">
                <GoPinIcon size={26} />
                <GoCartIcon size={26} />
                <RidesCarIcon size={26} />
                <RidesRouteIcon size={26} />
              </div>
            </Card>

            <Card className="space-y-3 p-5">
              <h3 className="font-display">Estados</h3>
              <EmptyState icon={<GoCartIcon size={22} />} title="Sin pedidos" description="Cuando pidas algo aparecerá aquí." />
              <ErrorState message="No pudimos cargar los datos." onRetry={() => push('Reintentando…')} />
              <Button onClick={() => setSheet(true)}>Abrir panel</Button>
            </Card>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl">Transiciones</h2>
          <Card className="space-y-3 p-5">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setLiveActivity({ app: 'go', message: 'Tu pedido llega en 12 min', to: '/go/orders' })}>
                Simular pedido activo
              </Button>
              <Button variant="secondary" onClick={() => setLiveActivity({ app: 'rides', message: 'Tu conductor llega en 3 min', to: '/rides' })}>
                Simular viaje activo
              </Button>
              <Button variant="ghost" onClick={() => setLiveActivity(null)}>Limpiar actividad</Button>
            </div>
          </Card>
        </section>
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Panel lateral">
        <p className="text-sm text-app-muted">Panel accesible, con cierre por Escape y foco restaurado.</p>
      </Sheet>
      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((items) => items.filter((item) => item.id !== id))} />
    </div>
  )
}
