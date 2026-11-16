import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button, Card, Chip } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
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
  const [addresses, setAddresses] = useState([{ label: 'Casa', line1: 'Av. Principal, Maracaibo', notes: '' }])
  const [selected, setSelected] = useState(0)
  const [payment, setPayment] = useState('tarjeta')
  const [instructions, setInstructions] = useState('')
  const [adding, setAdding] = useState(false)
  const [success, setSuccess] = useState(false)
  const form = useForm<AddressForm>({ resolver: zodResolver(addressSchema), defaultValues: { label: 'Casa', line1: '', notes: '' } })

  const baseFee = 2.5
  const coupon = useMemo(() => (couponCode ? validateCoupon(couponCode, +lines.reduce((a, l) => a + l.unitPrice * l.qty, 0).toFixed(2), baseFee) : null), [couponCode, lines])
  const totals = calcCartTotals(lines, baseFee, tipPercent, tipCustom, coupon?.discount || 0, coupon?.ok ? coupon.deliveryFee : baseFee)

  if (lines.length === 0 && !success) {
    return <div className="p-4 md:p-8 max-w-2xl mx-auto"><Card className="p-6">No hay items en el carrito.</Card></div>
  }

  const confirm = async () => {
    const payload = {
      restaurantId: lines[0]?.restaurantId,
      restaurantName: lines[0]?.restaurantName,
      lines,
      subtotal: totals.subtotal,
      fee: totals.effectiveFee,
      discount: totals.discount,
      tip: totals.tip,
      total: totals.total,
      address: addresses[selected]?.line1,
      payment,
      instructions,
    }
    const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const order = await res.json()
    setSuccess(true)
    clear()
    setTimeout(() => navigate(`/go/order/${order.id}`, { replace: true }), 1200)
  }

  if (success) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] text-center gap-3">
        <div className="w-20 h-20 rounded-full bg-vice-success/20 text-vice-success flex items-center justify-center text-4xl shadow-glow [--glow:#2BFFB0]">✓</div>
        <h1 className="font-display text-2xl text-vice-text">¡Pedido confirmado!</h1>
        <p className="text-vice-muted">Preparando tu seguimiento…</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-4">
      <h1 className="font-display text-2xl text-vice-text">Checkout</h1>
      <Card className="p-4 space-y-3">
        <div className="font-semibold text-vice-text">Dirección</div>
        <div className="space-y-2">
          {addresses.map((a, i) => (
            <button key={i} type="button" onClick={() => setSelected(i)} className={`w-full text-left p-3 rounded-input border ${selected === i ? 'border-vice-orange bg-vice-orange/10' : 'border-white/10 glass'}`}>
              <div className="font-medium text-vice-text">{a.label}</div>
              <div className="text-sm text-vice-muted">{a.line1}</div>
            </button>
          ))}
        </div>
        {!adding ? <Button variant="ghost" onClick={() => setAdding(true)}>Agregar nueva dirección</Button> : (
          <form className="space-y-2" onSubmit={form.handleSubmit((v) => { setAddresses((a) => [...a, { ...v, notes: v.notes || '' }]); setSelected(addresses.length); setAdding(false); form.reset() })}>
            <select {...form.register('label')} className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-3 text-vice-text">
              <option value="Casa">Casa</option><option value="Trabajo">Trabajo</option><option value="Otro">Otro</option>
            </select>
            <input {...form.register('line1')} className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="Dirección" />
            {form.formState.errors.line1 && <div className="text-xs text-vice-danger">{form.formState.errors.line1.message}</div>}
            <input {...form.register('notes')} className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="Notas (opcional)" />
            <div className="flex gap-2"><Button type="submit" size="sm">Guardar</Button><Button type="button" size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancelar</Button></div>
          </form>
        )}
      </Card>

      <Card className="p-4 space-y-3">
        <div className="font-semibold text-vice-text">Método de pago</div>
        <div className="flex flex-wrap gap-2">
          {([['tarjeta', 'Tarjeta'], ['efectivo', 'Efectivo'], ['billetera', 'Billetera Vice']] as const).map(([v, l]) => <Chip key={v} selected={payment === v} onClick={() => setPayment(v)}>{l}</Chip>)}
        </div>
      </Card>

      <Card className="p-4 space-y-2">
        <div className="font-semibold text-vice-text">Instrucciones de entrega</div>
        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full rounded-input bg-white/5 border border-white/15 p-3 text-vice-text" rows={3} placeholder="Ej: llamar al llegar" />
      </Card>

      <Card className="p-4 space-y-2">
        <div className="font-semibold text-vice-text mb-1">Resumen</div>
        <div className="flex justify-between text-sm text-vice-muted"><span>Subtotal</span><span className="text-vice-text">{formatMoney(totals.subtotal)}</span></div>
        <div className="flex justify-between text-sm text-vice-muted"><span>Envío</span><span className="text-vice-text">{formatMoney(totals.effectiveFee)}</span></div>
        <div className="flex justify-between text-sm text-vice-muted"><span>Propina</span><span className="text-vice-text">{formatMoney(totals.tip)}</span></div>
        <div className="flex justify-between font-semibold text-vice-text pt-2 border-t border-white/10"><span>Total</span><span>{formatMoney(totals.total)}</span></div>
      </Card>

      <Button className="w-full" onClick={confirm}>Confirmar pedido · {formatMoney(totals.total)}</Button>
    </div>
  )
}
