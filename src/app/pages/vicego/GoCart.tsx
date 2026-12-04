import { Minus, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Card, Chip, DualPrice, EmptyState, GoCartIcon, GoOffersIcon, Input } from '../../../shared/ui'
import { validateCoupon } from '../../../features/vicego/coupons'
import { calcCartTotals, useCartStore } from '../../../features/vicego/cartStore'

export default function GoCart() {
  const navigate = useNavigate()
  const { lines, updateQty, removeLine, tipPercent, tipCustom, setTipPercent, setTipCustom, couponCode, setCoupon } =
    useCartStore()
  const [code, setCode] = useState(couponCode || '')
  const [couponMsg, setCouponMsg] = useState<string | null>(null)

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

  const applyCoupon = () => {
    const res = validateCoupon(code, totals.subtotal, baseFee)
    if (res.ok) {
      setCoupon(res.code)
      setCouponMsg('Cupón aplicado')
    } else {
      setCoupon(null)
      setCouponMsg(res.message)
    }
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-4 md:p-8">
        <EmptyState
          icon={<GoCartIcon size={24} />}
          title="Tu carrito está vacío"
          description="Explora ViceGO y agrega algo rico para comenzar."
          action={
            <Link to="/go">
              <Button>Explorar ViceGO</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">
          {lines[0]?.restaurantName ?? 'ViceGO'}
        </p>
        <h1 className="font-display text-2xl text-app-text md:text-3xl">Carrito</h1>
      </header>

      <div className="space-y-3">
        {lines.map((l) => (
          <Card key={l.key} className="flex items-start gap-4 p-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-semibold text-app-text">{l.name}</div>
              {l.optionsSummary && <div className="text-xs text-app-muted">{l.optionsSummary}</div>}
              {l.note && <div className="text-xs text-app-muted">Nota: {l.note}</div>}
              <div className="pt-1 text-sm font-semibold text-app-text">
                <DualPrice value={l.unitPrice} />
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-chip border border-app-border bg-app-elevated p-1">
                <button
                  type="button"
                  aria-label={`Disminuir cantidad de ${l.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full text-app-text hover:bg-app-surface"
                  onClick={() => updateQty(l.key, l.qty - 1)}
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <span className="w-6 text-center text-sm font-medium tabular-nums">{l.qty}</span>
                <button
                  type="button"
                  aria-label={`Aumentar cantidad de ${l.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full text-app-text hover:bg-app-surface"
                  onClick={() => updateQty(l.key, l.qty + 1)}
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs text-app-danger transition-opacity hover:opacity-80"
                onClick={() => removeLine(l.key)}
              >
                <Trash2 size={13} aria-hidden="true" /> Quitar
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="space-y-3 p-5">
        <div className="text-sm font-semibold text-app-text">Propina para el repartidor</div>
        <div className="flex flex-wrap gap-2">
          {[0, 10, 15, 20].map((p) => (
            <Chip key={p} selected={tipPercent === p} onClick={() => setTipPercent(p)}>
              {p}%
            </Chip>
          ))}
          <Chip selected={tipPercent === 'custom'} onClick={() => setTipPercent('custom')}>
            Otra
          </Chip>
        </div>
        {tipPercent === 'custom' && (
          <div className="max-w-[160px]">
            <Input
              type="number"
              min={0}
              value={tipCustom}
              onChange={(e) => setTipCustom(Number(e.target.value))}
              aria-label="Propina personalizada"
              placeholder="0.00"
            />
          </div>
        )}
      </Card>

      <Card className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-app-text">
          <GoOffersIcon size={16} className="text-app-accent" />
          <span>Cupón promocional</span>
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="VICE10 o GOFREE"
              aria-label="Código de cupón"
            />
          </div>
          <Button variant="secondary" className="h-12" onClick={applyCoupon}>
            Aplicar
          </Button>
        </div>
        {couponMsg && (
          <p className={`text-sm ${coupon?.ok ? 'text-app-success' : 'text-app-danger'}`} role="status">
            {couponMsg}
          </p>
        )}
      </Card>

      <Card className="space-y-2.5 p-5">
        <Row label="Subtotal" value={totals.subtotal} />
        <Row label="Envío" value={totals.effectiveFee} />
        {totals.discount > 0 && <Row label="Descuento" value={totals.discount} prefix="- " />}
        <Row label="Propina" value={totals.tip} />
        <div className="flex justify-between border-t border-app-border pt-3 text-base font-semibold text-app-text tabular-nums">
          <span>Total</span>
          <DualPrice value={totals.total} inline />
        </div>
      </Card>

      <Button className="w-full flex-wrap gap-x-1.5" size="lg" onClick={() => navigate('/go/checkout')}>
        <span>Continuar al checkout ·</span>
        <DualPrice value={totals.total} inline secondaryClassName="text-white/80" />
      </Button>
    </div>
  )
}

function Row({ label, value, prefix }: { label: string; value: number; prefix?: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm text-app-muted">
      <span>{label}</span>
      <DualPrice value={value} prefix={prefix} inline className="text-app-text" />
    </div>
  )
}
