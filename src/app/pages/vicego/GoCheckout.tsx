import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import {
  Button,
  Card,
  Badge,
  DualPrice,
  EmptyState,
  ErrorState,
  GoCartIcon,
  GoPaymentIcon,
  GoPinIcon,
  Input,
  SuccessBurst,
} from '../../../shared/ui'
import { CITY } from '../../../shared/lib/constants'
import { useAppStore } from '../../../shared/stores/appStore'
import {
  createOrder,
} from '../../../shared/api/delivery'
import { useAddressBook } from '../../../shared/api/useAddressBook'
import { loadSavedPaymentMethods } from '../../../shared/lib/paymentMethods'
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
  const { addresses: storedAddresses, addAddress } = useAddressBook()
  const setLiveActivity = useAppStore((s) => s.setLiveActivity)
  const [paymentMethods] = useState(loadSavedPaymentMethods)

  const [selectedId, setSelectedId] = useState<string>(() => storedAddresses[0]?.id ?? 'default')
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null)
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
      storedAddresses.length > 0
        ? storedAddresses
        : [{ id: 'default', label: 'Casa', line1: 'Av. Principal, Maracaibo', lat: CITY.center.lat, lng: CITY.center.lng }],
    [storedAddresses],
  )
  const activeAddress = addresses.find((a) => a.id === selectedId) ?? addresses[0]
  const selectedPayment =
    paymentMethods.find((method) => method.id === selectedPaymentId) ??
    paymentMethods.find((method) => method.isDefault) ??
    paymentMethods[0]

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
    if (!selectedPayment) return
    setSubmitError(null)
    setSubmitting(true)
    try {
      const orderId = await createOrder({
        restaurantId: lines[0]?.restaurantId ?? '',
        restaurantName: lines[0]?.restaurantName ?? 'ViceGO',
        lines,
        subtotal: totals.subtotal,
        fee: totals.effectiveFee,
        discount: totals.discount,
        tip: totals.tip,
        total: totals.total,
        address: activeAddress?.line1 ?? 'Dirección guardada',
        payment: selectedPayment.paymentMethod,
        instructions,
      })
      setSuccess(true)
      setLiveActivity({
        app: 'go',
        message: `Pedido en ${lines[0]?.restaurantName ?? 'ViceGO'}`,
        to: `/go/order/${orderId}`,
      })
      clear()
      setTimeout(() => navigate(`/go/order/${orderId}`, { replace: true }), 1100)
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
              void addAddress({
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
        <fieldset className="space-y-3">
          <legend className="flex items-center gap-2 text-sm font-semibold text-app-text">
          <GoPaymentIcon size={17} className="text-app-accent" />
            <span>Método de pago guardado</span>
          </legend>
          {paymentMethods.length > 0 ? (
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-input border p-3.5 transition-colors ${
                    selectedPayment?.id === method.id
                      ? 'border-app-accent bg-app-accent/10'
                      : 'border-app-border bg-app-elevated/40 hover:border-app-border-strong'
                  }`}
                >
                  <input
                    type="radio"
                    name="checkout-payment-method"
                    value={method.id}
                    checked={selectedPayment?.id === method.id}
                    onChange={() => setSelectedPaymentId(method.id)}
                    className="mt-1 accent-app-accent"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-medium text-app-text">
                      {method.label}
                      {method.isDefault && <Badge tone="accent">Predeterminado</Badge>}
                    </span>
                    <span className="mt-0.5 block text-sm text-app-muted">{method.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="space-y-2 text-sm text-app-muted">
              <p>No tienes métodos guardados para pagar este pedido.</p>
              <Link to="/profile/payments" className="font-semibold text-app-accent hover:underline">
                Agregar método de pago
              </Link>
            </div>
          )}
        </fieldset>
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
          <DualPrice value={totals.subtotal} inline className="text-app-text" />
        </div>
        <div className="flex justify-between text-sm text-app-muted tabular-nums">
          <span>Envío</span>
          <DualPrice value={totals.effectiveFee} inline className="text-app-text" />
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between text-sm text-app-muted tabular-nums">
            <span>Descuento</span>
            <DualPrice value={totals.discount} prefix="- " inline className="text-app-success" />
          </div>
        )}
        <div className="flex justify-between text-sm text-app-muted tabular-nums">
          <span>Propina</span>
          <DualPrice value={totals.tip} inline className="text-app-text" />
        </div>
        <div className="flex justify-between border-t border-app-border pt-3 font-semibold text-app-text tabular-nums">
          <span>Total</span>
          <DualPrice value={totals.total} inline />
        </div>
      </Card>

      {submitError && <ErrorState title="Error al confirmar" message={submitError} onRetry={() => void confirm()} />}

      <Button
        className="w-full flex-wrap gap-x-1.5"
        size="lg"
        loading={submitting}
        disabled={!selectedPayment}
        onClick={() => void confirm()}
      >
        <span>Confirmar pedido ·</span>
        <DualPrice value={totals.total} inline secondaryClassName="text-white/80" />
      </Button>
    </div>
  )
}
