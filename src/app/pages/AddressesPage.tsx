import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { useAddressBook } from '../../shared/api/useAddressBook'
import { CITY } from '../../shared/lib/constants'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  GoPinIcon,
  Input,
  Sheet,
  ToastViewport,
  type ToastItem,
} from '../../shared/ui'

const schema = z.object({
  label: z.enum(['Casa', 'Trabajo', 'Otro']),
  line1: z.string().min(4, 'Ingresa una dirección válida'),
  notes: z.string().optional(),
})

type AddressForm = z.infer<typeof schema>

export default function AddressesPage() {
  const { addresses, isLoading, addAddress, removeAddress } = useAddressBook()
  const [open, setOpen] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const form = useForm<AddressForm>({
    resolver: zodResolver(schema),
    defaultValues: { label: 'Casa', line1: '', notes: '' },
  })

  const pushToast = (message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000)
  }

  const onSubmit = async (values: AddressForm) => {
    const jitterLat = (Math.random() - 0.5) * 0.012
    const jitterLng = (Math.random() - 0.5) * 0.012
    await addAddress({
      id: `place-${Date.now()}`,
      label: values.label,
      line1: values.line1.trim(),
      notes: values.notes?.trim() || undefined,
      lat: +(CITY.center.lat + jitterLat).toFixed(5),
      lng: +(CITY.center.lng + jitterLng).toFixed(5),
    })
    form.reset({ label: 'Casa', line1: '', notes: '' })
    setOpen(false)
    pushToast('Dirección guardada y sincronizada con tu cuenta.')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link to="/profile" className="text-xs font-medium uppercase tracking-[0.16em] text-app-muted hover:text-app-text">
            ← Perfil
          </Link>
          <h1 className="font-display text-2xl text-app-text md:text-3xl">Direcciones guardadas</h1>
          <p className="text-sm text-app-muted">Disponibles en ViceGO y ViceRides, sincronizadas con tu cuenta.</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          Nueva dirección
        </Button>
      </header>

      {isLoading && addresses.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="h-24 animate-pulse rounded-card bg-app-elevated" />
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<GoPinIcon size={24} />}
          title="No tienes direcciones guardadas"
          description="Agrega tu casa, trabajo u otro punto frecuente para pedir más rápido."
          action={<Button size="sm" onClick={() => setOpen(true)}>Agregar dirección</Button>}
        />
      ) : (
        <div className="space-y-3">
          {addresses.map((place, index) => (
            <Card key={place.id} className="flex items-start justify-between gap-4 p-5">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-input bg-app-accent/12 text-app-accent">
                  <GoPinIcon size={18} />
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-app-text">{place.label || 'Guardado'}</span>
                    {index === 0 && <Badge tone="accent">Principal</Badge>}
                  </div>
                  <p className="text-sm text-app-muted">{place.line1}</p>
                  {place.notes && <p className="text-xs text-app-muted">Nota: {place.notes}</p>}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Eliminar ${place.label || place.line1}`}
                onClick={() => {
                  removeAddress(place.id)
                  pushToast('Dirección eliminada.', 'info')
                }}
                className="rounded-input p-2 text-app-muted transition-colors hover:bg-app-danger/10 hover:text-app-danger"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Nueva dirección">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="addr-label" className="block text-sm font-medium text-app-text">
              Etiqueta
            </label>
            <select
              id="addr-label"
              {...form.register('label')}
              className="h-12 w-full rounded-input border border-app-border-strong bg-app-surface px-3 text-app-text outline-none focus:border-app-accent"
            >
              <option value="Casa">Casa</option>
              <option value="Trabajo">Trabajo</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <Input
            {...form.register('line1')}
            label="Dirección"
            placeholder="Ej: Av. 5 de Julio con calle 72"
            error={form.formState.errors.line1?.message}
          />
          <Input
            {...form.register('notes')}
            label="Referencia o notas (opcional)"
            placeholder="Portón gris, piso 3…"
          />
          <div className="flex gap-2 pt-2">
            <Button type="submit" className="flex-1">
              Guardar dirección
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
