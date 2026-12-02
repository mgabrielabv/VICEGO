import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  GoPaymentIcon,
  Input,
  Sheet,
  ToastViewport,
  type ToastItem,
} from '../../shared/ui'

type LocalPaymentMethod = {
  id: string
  kind: 'tarjeta' | 'efectivo' | 'billetera'
  label: string
  detail: string
  isDefault: boolean
}

const STORAGE_KEY = 'vice-payments'

const defaultMethods: LocalPaymentMethod[] = [
  { id: 'pm-card', kind: 'tarjeta', label: 'Tarjeta Visa', detail: '•••• 4242', isDefault: true },
  { id: 'pm-wallet', kind: 'billetera', label: 'Billetera VICE', detail: 'Saldo promocional', isDefault: false },
  { id: 'pm-cash', kind: 'efectivo', label: 'Efectivo', detail: 'Pago al recibir o llegar', isDefault: false },
]

function loadMethods(): LocalPaymentMethod[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultMethods
    const parsed = JSON.parse(raw) as LocalPaymentMethod[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultMethods
  } catch {
    return defaultMethods
  }
}

const schema = z.object({
  label: z.string().min(2, 'Nombre requerido'),
  last4: z.string().regex(/^\d{4}$/, 'Ingresa los últimos 4 dígitos'),
})

type CardForm = z.infer<typeof schema>

export default function PaymentsPage() {
  const [methods, setMethods] = useState<LocalPaymentMethod[]>(() => loadMethods())
  const [open, setOpen] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(methods))
    } catch {
      // ignore storage errors
    }
  }, [methods])

  const form = useForm<CardForm>({
    resolver: zodResolver(schema),
    defaultValues: { label: '', last4: '' },
  })

  const pushToast = (message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000)
  }

  const setDefault = (id: string) => {
    setMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })))
    pushToast('Método predeterminado actualizado.')
  }

  const removeMethod = (id: string) => {
    setMethods((prev) => {
      const next = prev.filter((m) => m.id !== id)
      if (next.length > 0 && !next.some((m) => m.isDefault) && next[0]) {
        next[0] = { ...next[0], isDefault: true }
      }
      return next
    })
    pushToast('Método eliminado.', 'info')
  }

  const onSubmit = (values: CardForm) => {
    const item: LocalPaymentMethod = {
      id: `pm-${Date.now()}`,
      kind: 'tarjeta',
      label: values.label.trim(),
      detail: `•••• ${values.last4}`,
      isDefault: methods.length === 0,
    }
    setMethods((prev) => [item, ...prev])
    form.reset({ label: '', last4: '' })
    setOpen(false)
    pushToast('Tarjeta agregada localmente.')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link to="/profile" className="text-xs font-medium uppercase tracking-[0.16em] text-app-muted hover:text-app-text">
            ← Perfil
          </Link>
          <h1 className="font-display text-2xl text-app-text md:text-3xl">Métodos de pago</h1>
          <p className="text-sm text-app-muted">Configuración local simulada para tus pedidos y viajes.</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          Agregar tarjeta
        </Button>
      </header>

      {methods.length === 0 ? (
        <EmptyState
          icon={<GoPaymentIcon size={24} />}
          title="Sin métodos de pago"
          description="Agrega una tarjeta o usa efectivo al recibir."
          action={<Button size="sm" onClick={() => setOpen(true)}>Agregar tarjeta</Button>}
        />
      ) : (
        <div className="space-y-3">
          {methods.map((m) => (
            <Card key={m.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-input bg-app-accent/12 text-app-accent">
                  <GoPaymentIcon size={18} />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-app-text">{m.label}</span>
                    {m.isDefault && <Badge tone="accent">Predeterminado</Badge>}
                  </div>
                  <p className="text-sm text-app-muted">{m.detail}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!m.isDefault && (
                  <Button size="sm" variant="secondary" onClick={() => setDefault(m.id)}>
                    Usar por defecto
                  </Button>
                )}
                {methods.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Eliminar ${m.label}`}
                    onClick={() => removeMethod(m.id)}
                    className="rounded-input p-2 text-app-muted transition-colors hover:bg-app-danger/10 hover:text-app-danger"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Agregar tarjeta (simulada)">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            {...form.register('label')}
            label="Nombre o banco"
            placeholder="Ej: Mastercard Vice"
            error={form.formState.errors.label?.message}
          />
          <Input
            {...form.register('last4')}
            label="Últimos 4 dígitos"
            inputMode="numeric"
            maxLength={4}
            placeholder="8812"
            error={form.formState.errors.last4?.message}
          />
          <p className="text-xs text-app-muted">
            Solo se guardan los últimos 4 dígitos localmente en tu navegador (sin pasarela real).
          </p>
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1">
              Guardar
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      </Sheet>

      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </div>
  )
}
