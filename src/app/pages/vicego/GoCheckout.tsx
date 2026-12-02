import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  GoCartIcon,
  GoPaymentIcon,
  GoPinIcon,
  Input,
  SuccessBurst,
} from '../../../shared/ui'
import { CITY } from '../../../shared/lib/constants'
import { formatMoney } from '../../../shared/lib/format'
import { useAppStore } from '../../../shared/stores/appStore'
import { useRidesStore } from '../../../features/viceRides/store'
import { validateCoupon } from '../../../features/vicego/coupons'
import { calcCartTotals, useCartStore } from '../../../features/vicego/cartStore'

const addressSchema = z.object({
  label: z.enum(['Casa', 'Trabajo', 'Otro']),
  line1: z.string().min(4, 'Ingresa una dirección válida'),
  notes: z.string().optional(),
})
type AddressForm = z.infer<typeof addressSchema>

export default function GoCheckout() {
  const navigate = useNavigate()
  const { lines, tipPercent, tipCustom, couponCode, clear } = useCartStore()
  const savedPlaces = useRidesStore((s) => s.savedPlaces)
  const addSavedPlace = useRidesStore((s) => s.addSavedPlace)
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)

  const [selectedId, setSelectedId] = useState<string>(() => savedPlaces[0]?.id ?? 'default')
  const [payment, setPayment] = useState('tarjeta')
  const [instructions, setInstructions] = useState('')
  const [adding, setAdding] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const form = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: 'Casa', line1: '', notes: '' },
  })

  const addresses = useMemo(
    () =>
      savedPlaces.length > 0
        ? savedPlaces
        : [{ id: 'default', label: 'Casa', line1: 'Av. Principal, Maracaibo', lat: CITY.center.lat, lng: CITY.center.lng }],
    [savedPlaces],
  )
  const activeAddress = addresses.find((a) => a.id === selectedId) ?? addresses[0]

  const baseFee = 2.5
  const coupon = useMemo(
    () =>
      couponCode
        ? validateCoupon(couponCode, +lines.reduce((a, l) => a + l.unitPrice * l.qty, 0).toFixed(2), baseFee)
        : null,
    [couponCode, lines],
  )
  const totals = calcCartTotals(
    lines,
    baseFee,
    tipPercent,
    tipCustom,
    coupon?.discount || 0,
    coupon?.ok ? coupon.deliveryFee : baseFee,
  )

  if (lines.length === 0 && !success) {
    return (
      <div className="mx-auto max-w-2xl p-4 md:p-8">
        <EmptyState
          icon={<GoCartIcon size={24} />}
          title="No hay productos en tu carrito"
          description="Agrega algún plato antes de pasar al checkout."
          action={
            <Link to="/go">
              <Button>Ir a ViceGO</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const confirm = async () => {
    setSubmitError(null)
    setSubmitting(true)
    try {
      const payload = {
        restaurantId: lines[0]?.restaurantId,
        restaurantName: lines[0]?.restaurantName,
        lines,
        subtotal: totals.subtotal,
        fee: totals.effectiveFee,
        discount: totals.discount,
        tip: totals.tip,
        total: totals.total,
        address: activeAddress?.line1 ?? 'Dirección guardada',
        payment,
        instructions,
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('No se pudo confirmar el pedido')
      const order = (await res.json()) as { id: string }
      setSuccess(true)
      setLiveActivity({
        app: 'go',
        message: `Pedido en ${lines[0]?.restaurantName ?? 'ViceGO'}`,
        to: `/go/order/${order.id}`,
      })
      clear()
      setTimeout(() => navigate(`/go/order/${order.id}`, { replace: true }), 1100)
    } catch {
      setSubmitError('No pudimos enviar tu pedido. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center">
        <SuccessBurst open label="¡Pedido confirmado!" />
        <p className="text-sm text-app-muted">Abriendo seguimiento en tiempo real…</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">ViceGO</p>
        <h1 className="font-display text-2xl text-app-text md:text-3xl">Checkout</h1>
      </header>

      <Card className="space-y-4 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-app-text">
          <GoPinIcon size={17} className="text-app-accent" />
          <span>Dirección de entrega</span>
        </div>
        <div className="space-y-2">
          {addresses.map((a) => {
            const active = activeAddress?.id === a.id
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedId(a.id)}
                className={`w-full rounded-input border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-app-accent bg-app-accent/10'
                    : 'border-app-border bg-app-elevated/40 hover:border-app-border-strong'
                }`}
              >
                <div className="font-medium text-app-text">{a.label || 'Dirección'}</div>
                <div className="mt-0.5 text-sm text-app-muted">{a.line1}</div>
                {a.notes && <div className="mt-0.5 text-xs text-app-muted">Nota: {a.notes}</div>}
              </button>
            )
          })}
        </div>

        {!adding ? (
          <Button variant="ghost" size="sm" onClick={() => setAdding(true)}>
            Agregar nueva dirección
          </Button>
        ) : (
          <form
            className="space-y-3 border-t border-app-border pt-4"
            onSubmit={form.handleSubmit((v) => {
              const id = `addr-${Date.now()}`
              addSavedPlace({
                id,
                label: v.label,
                line1: v.line1,
                notes: v.notes || undefined,
                lat: CITY.center.lat,
                lng: CITY.center.lng,
              })
              setSelectedId(id)
              setAdding(false)
              form.reset()
            })}
          >
            <div className="space-y-1.5">
              <label htmlFor="checkout-address-label" className="block text-sm font-medium text-app-text">
                Etiqueta
              </label>
              <select
                id="checkout-address-label"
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
              placeholder="Ej: Av. El Milagro, Edif. Costa"
              error={form.formState.errors.line1?.message}
            />
            <Input {...form.register('notes')} label="Notas (opcional)" placeholder="Apartamento, referencia…" />
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Guardar
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setAdding(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </Card>

      <Card className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-app-text">
          <GoPaymentIcon size={17} className="text-app-accent" />
          <span>Método de pago</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['tarjeta', 'Tarjeta'],
              ['efectivo', 'Efectivo'],
              ['billetera', 'Billetera VICE'],
            ] as const
          ).map(([v, l]) => (
            <Chip key={v} selected={payment === v} onClick={() => setPayment(v)}>
              {l}
            </Chip>
          ))}
        </div>
      </Card>

      <Card className="space-y-2 p-5">
        <label htmlFor="checkout-instructions" className="block text-sm font-semibold text-app-text">
          Instrucciones de entrega
        </label>
        <textarea
          id="checkout-instructions"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          className="w-full rounded-input border border-app-border-strong bg-app-surface p-3 text-sm text-app-text placeholder:text-app-muted outline-none focus:border-app-accent"
          rows={3}
          placeholder="Ej: llamar al llegar o dejar en recepción"
        />
      </Card>

      <Card className="space-y-2 p-5">
        <div className="mb-1 text-sm font-semibold text-app-text">Resumen</div>
        <div className="flex justify-between text-sm text-app-muted tabular-nums">
          <span>Subtotal</span>
          <span className="text-app-text">{formatMoney(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-app-muted tabular-nums">
          <span>Envío</span>
          <span className="text-app-text">{formatMoney(totals.effectiveFee)}</span>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between text-sm text-app-muted tabular-nums">
            <span>Descuento</span>
            <span className="text-app-success">- {formatMoney(totals.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-app-muted tabular-nums">
          <span>Propina</span>
          <span className="text-app-text">{formatMoney(totals.tip)}</span>
        </div>
        <div className="flex justify-between border-t border-app-border pt-3 font-semibold text-app-text tabular-nums">
          <span>Total</span>
          <span>{formatMoney(totals.total)}</span>
        </div>
      </Card>

      {submitError && <ErrorState title="Error al confirmar" message={submitError} onRetry={() => void confirm()} />}

      <Button className="w-full" size="lg" loading={submitting} onClick={() => void confirm()}>
        Confirmar pedido · {formatMoney(totals.total)}
      </Button>
    </div>
  )
}
