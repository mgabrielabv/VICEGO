import { Minus, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Card, Chip } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { validateCoupon } from '../../../features/vicego/coupons'
import { calcCartTotals, useCartStore } from '../../../features/vicego/cartStore'

export default function GoCart() {
  const navigate = useNavigate()
  const { lines, updateQty, removeLine, tipPercent, tipCustom, setTipPercent, setTipCustom, couponCode, setCoupon } = useCartStore()
  const [code, setCode] = useState(couponCode || '')
  const [couponMsg, setCouponMsg] = useState<string | null>(null)

  const baseFee = 2.5
  const coupon = useMemo(() => (couponCode ? validateCoupon(couponCode, +lines.reduce((a, l) => a + l.unitPrice * l.qty, 0).toFixed(2), baseFee) : null), [couponCode, lines])
  const totals = calcCartTotals(lines, baseFee, tipPercent, tipCustom, coupon?.discount || 0, coupon?.ok ? coupon.deliveryFee : baseFee)

  const applyCoupon = () => {
    const res = validateCoupon(code, totals.subtotal, baseFee)
    if (res.ok) { setCoupon(res.code); setCouponMsg('Cupón aplicado') } else { setCoupon(null); setCouponMsg(res.message) }
  }

  if (lines.length === 0) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto">
        <Card className="p-8 text-center space-y-3">
          <div className="text-4xl">🛒</div>
          <h1 className="font-display text-xl text-vice-text">Tu carrito está vacío</h1>
          <p className="text-vice-muted">Explora ViceGO y agrega algo rico.</p>
          <Link to="/go" className="inline-block"><Button>Ir a ViceGO</Button></Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-4">
      <h1 className="font-display text-2xl text-vice-text">Carrito</h1>
      <div className="space-y-3">
        {lines.map((l) => (
          <Card key={l.key} className="p-4 flex gap-3 items-start">
            <div className="flex-1">
              <div className="font-semibold text-vice-text">{l.name}</div>
              {l.optionsSummary && <div className="text-xs text-vice-muted">{l.optionsSummary}</div>}
              {l.note && <div className="text-xs text-vice-muted">Nota: {l.note}</div>}
              <div className="text-sm mt-1">{formatMoney(l.unitPrice)}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="inline-flex items-center gap-2"><button className="p-1.5 rounded-input glass" onClick={() => updateQty(l.key, l.qty - 1)}><Minus size={14} /></button><span className="w-5 text-center">{l.qty}</span><button className="p-1.5 rounded-input glass" onClick={() => updateQty(l.key, l.qty + 1)}><Plus size={14} /></button></div>
              <button className="text-vice-danger text-xs inline-flex items-center gap-1" onClick={() => removeLine(l.key)}><Trash2 size={14} /> Quitar</button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 space-y-3">
        <div className="font-semibold text-vice-text">Propina</div>
        <div className="flex flex-wrap gap-2">
          {[0, 10, 15, 20].map((p) => <Chip key={p} selected={tipPercent === p} onClick={() => setTipPercent(p)}>{p}%</Chip>)}
          <Chip selected={tipPercent === 'custom'} onClick={() => setTipPercent('custom')}>Otra</Chip>
        </div>
        {tipPercent === 'custom' && <input type="number" min={0} value={tipCustom} onChange={(e) => setTipCustom(Number(e.target.value))} className="w-32 h-10 rounded-input bg-white/5 border border-white/15 px-3 text-vice-text" aria-label="Propina personalizada" />}
      </Card>

      <Card className="p-4 space-y-3">
        <div className="font-semibold text-vice-text">Cupón</div>
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} className="flex-1 h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="VICE10 o GOFREE" />
          <Button variant="secondary" onClick={applyCoupon}>Aplicar</Button>
        </div>
        {couponMsg && <div className={`text-sm ${coupon?.ok ? 'text-vice-success' : 'text-vice-danger'}`}>{couponMsg}</div>}
      </Card>

      <Card className="p-4 space-y-2">
        <Row label="Subtotal" value={formatMoney(totals.subtotal)} />
        <Row label="Envío" value={formatMoney(totals.effectiveFee)} />
        {totals.discount > 0 && <Row label="Descuento" value={`- ${formatMoney(totals.discount)}`} />}
        <Row label="Propina" value={formatMoney(totals.tip)} />
        <div className="border-t border-white/10 pt-2 flex justify-between font-semibold text-vice-text"><span>Total</span><span>{formatMoney(totals.total)}</span></div>
      </Card>

      <Button className="w-full" onClick={() => navigate('/go/checkout')}>Continuar al checkout</Button>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between text-sm text-vice-muted"><span>{label}</span><span className="text-vice-text">{value}</span></div>
}
