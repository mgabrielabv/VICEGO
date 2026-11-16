import { useQuery } from '@tanstack/react-query'
import { Heart, Minus, Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button, Card, Chip, Sheet, Skeleton } from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { useCartStore } from '../../../features/vicego/cartStore'
import type { MenuItem, MenuSection, Restaurant } from '../../../features/vicego/types'

function useMenu(id: string) {
  return useQuery({ queryKey: ['menu', id], queryFn: async () => (await (await fetch(`/api/restaurants/${id}/menu`)).json()) as { sections: MenuSection[] }, enabled: !!id })
}

export default function GoRestaurant() {
  const { id = '' } = useParams()
  const { data: r, isLoading } = useQuery({ queryKey: ['restaurant', id], queryFn: async () => (await (await fetch(`/api/restaurants/${id}`)).json()) as Restaurant, enabled: !!id })
  const { data: menu } = useMenu(id)
  const sections = menu?.sections ?? []
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [qty, setQty] = useState(1)
  const [opts, setOpts] = useState<Record<string, string[]>>({})
  const [note, setNote] = useState('')
  const [fav, setFav] = useState(false)
  const [confirm, setConfirm] = useState<{ from: string; pending: () => void } | null>(null)
  const addLine = useCartStore((s) => s.addLine)
  const cartCount = useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0))

  const openItem = (it: MenuItem) => {
    setSelected(it)
    setQty(1)
    setNote('')
    const init: Record<string, string[]> = {}
    it.modifiers?.forEach((g) => { if (g.required && g.options[0]) init[g.id] = [g.options[0].id] })
    setOpts(init)
  }

  const toggleOpt = (gid: string, oid: string, max: number, required: boolean) => {
    setOpts((prev) => {
      const cur = prev[gid] || []
      const has = cur.includes(oid)
      let next = has ? cur.filter((x) => x !== oid) : [...cur, oid]
      if (!has && max === 1) next = [oid]
      if (!has && next.length > max) next = next.slice(next.length - max)
      if (required && next.length === 0) next = [oid]
      return { ...prev, [gid]: next }
    })
  }

  const extras = useMemo(() => {
    if (!selected) return 0
    let e = 0
    selected.modifiers?.forEach((g) => {
      const chosen = opts[g.id] || []
      g.options.forEach((o) => { if (chosen.includes(o.id)) e += o.extra })
    })
    return e
  }, [selected, opts])

  const canAdd = useMemo(() => {
    if (!selected) return false
    return (selected.modifiers || []).every((g) => !g.required || (opts[g.id]?.length ?? 0) > 0)
  }, [selected, opts])

  const doAdd = (force = false) => {
    if (!selected || !r) return
    const optionIds = Object.values(opts).flat()
    const optionsSummary = (selected.modifiers || []).flatMap((g) => g.options.filter((o) => (opts[g.id] || []).includes(o.id)).map((o) => o.name)).join(', ')
    const unitPrice = +(selected.price + extras).toFixed(2)
    const key = `${selected.id}|${optionIds.sort().join(',')}|${note.trim()}`
    const res = addLine({ key, itemId: selected.id, restaurantId: r.id, restaurantName: r.name, name: selected.name, qty, selectedOptionIds: optionIds, optionsSummary, note: note.trim() || undefined, unitPrice }, { force })
    if (res.needsConfirm) {
      setConfirm({ from: res.fromRestaurant || 'otro restaurante', pending: () => doAdd(true) })
      return
    }
    setSelected(null)
    setConfirm(null)
  }

  if (isLoading || !r) return <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-3"><Skeleton className="h-48 rounded-card" /><Skeleton className="h-24 rounded-card" /></div>

  return (
    <div className="pb-24 md:pb-8">
      <div className="h-44 md:h-60 w-full relative" style={{ background: `center/cover url(${r.cover})` }}>
        <div className="absolute inset-0 bg-gradient-to-t from-vice-bg via-vice-bg/20 to-transparent" />
        <button type="button" onClick={() => setFav((v) => !v)} aria-label="Favorito" className="absolute top-4 right-4 p-2 rounded-full glass text-vice-pink">
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-4 -mt-10 relative">
        <Card className="p-4 md:p-5 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl text-vice-text">{r.name}</h1>
              <div className="text-sm text-vice-muted">{r.cuisine.join(', ')} · {r.hours}</div>
            </div>
            <div className="text-right text-sm">
              <div className="text-vice-yellow inline-flex items-center gap-1"><Star size={14} /> {r.rating} <span className="text-vice-muted">({r.reviewsCount})</span></div>
              <div className="text-vice-muted">{r.etaMin}-{r.etaMax} min · {r.deliveryFee === 0 ? 'Envío gratis' : formatMoney(r.deliveryFee)}</div>
            </div>
          </div>
          {!r.isOpen && <div className="text-sm text-vice-danger">Restaurante cerrado por ahora. Puedes ver el menú, pero no ordenar.</div>}
          {r.promo && <div className="text-sm text-vice-orange">{r.promo}</div>}
        </Card>

        <div className="md:grid md:grid-cols-[220px,1fr] gap-6">
          <nav className="hidden md:block sticky top-24 self-start space-y-1">
            {sections.map((s) => <a key={s.id} href={`#${s.id}`} className="block px-3 py-2 rounded-input text-sm text-vice-muted hover:text-vice-text hover:bg-white/5">{s.title}</a>)}
          </nav>
          <div className="space-y-6">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="space-y-3 scroll-mt-24">
                <h2 className="font-display text-lg text-vice-text">{s.title}</h2>
                <div className="grid gap-3">
                  {s.items.map((it) => (
                    <button key={it.id} type="button" disabled={!r.isOpen} onClick={() => openItem(it)} className="text-left glass rounded-card p-3 flex gap-3 border border-white/10 hover:bg-white/5 disabled:opacity-60 disabled:cursor-not-allowed">
                      <div className="w-20 h-20 rounded-input shrink-0" style={{ background: `center/cover url(${it.image})` }} />
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-vice-text flex items-center gap-2">{it.name} {it.popular && <span className="text-[10px] px-2 py-0.5 rounded-chip bg-vice-orange/20 text-vice-orange">Popular</span>}</div>
                        <div className="text-xs text-vice-muted line-clamp-2">{it.description}</div>
                        <div className="text-sm text-vice-text mt-1">{formatMoney(it.price)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-30">
          <Link to="/go/cart" className="inline-flex items-center gap-2 px-5 py-3 rounded-chip bg-vice-orange text-[#1a1025] font-semibold shadow-glow [--glow:#FF8A3D]">Ver carrito · {cartCount} {cartCount === 1 ? 'item' : 'items'}</Link>
        </div>
      )}

      <Sheet open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-vice-muted">{selected.description}</p>
            {selected.modifiers?.map((g) => (
              <div key={g.id} className="space-y-2">
                <div className="text-sm font-semibold text-vice-text">{g.title} {g.required && <span className="text-vice-pink">*</span>} <span className="text-vice-muted font-normal">(máx {g.max})</span></div>
                <div className="flex flex-wrap gap-2">
                  {g.options.map((o) => {
                    const sel = (opts[g.id] || []).includes(o.id)
                    return <Chip key={o.id} selected={sel} onClick={() => toggleOpt(g.id, o.id, g.max, g.required)}>{o.name}{o.extra ? ` (+${formatMoney(o.extra)})` : ''}</Chip>
                  })}
                </div>
              </div>
            ))}
            <label className="block space-y-1"><span className="text-sm text-vice-text">Nota</span><input value={note} onChange={(e) => setNote(e.target.value)} className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="Ej: sin cebolla" /></label>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-3"><button type="button" className="p-2 rounded-input glass" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={16} /></button><span>{qty}</span><button type="button" className="p-2 rounded-input glass" onClick={() => setQty((q) => q + 1)}><Plus size={16} /></button></div>
              <Button onClick={() => doAdd(false)} disabled={!canAdd || !r.isOpen}>Agregar · {formatMoney((selected.price + extras) * qty)}</Button>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title="Cambiar de restaurante">
        {confirm && (
          <div className="space-y-4">
            <p className="text-vice-text">Tu carrito tiene pedidos de <b>{confirm.from}</b>. ¿Vaciarlo y empezar con <b>{r.name}</b>?</p>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => confirm.pending()}>Vaciar</Button>
              <Button className="flex-1" variant="ghost" onClick={() => setConfirm(null)}>Mantener</Button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
