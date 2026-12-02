import { useQuery } from '@tanstack/react-query'
import { Minus, Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  Chip,
  ErrorState,
  GoCartIcon,
  GoHeartIcon,
  Input,
  Sheet,
  Skeleton,
} from '../../../shared/ui'
import { formatMoney } from '../../../shared/lib/format'
import { useCartStore } from '../../../features/vicego/cartStore'
import type { MenuItem, MenuSection, Restaurant } from '../../../features/vicego/types'

function useMenu(id: string) {
  return useQuery({
    queryKey: ['menu', id],
    queryFn: async () => {
      const res = await fetch(`/api/restaurants/${id}/menu`)
      if (!res.ok) throw new Error('No pudimos cargar el menú')
      return (await res.json()) as { sections: MenuSection[] }
    },
    enabled: !!id,
  })
}

export default function GoRestaurant() {
  const { id = '' } = useParams()
  const {
    data: r,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: async () => {
      const res = await fetch(`/api/restaurants/${id}`)
      if (!res.ok) throw new Error('No pudimos cargar el restaurante')
      return (await res.json()) as Restaurant
    },
    enabled: !!id,
  })
  const { data: menu, isError: menuError, refetch: refetchMenu } = useMenu(id)
  const sections = menu?.sections ?? []
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [qty, setQty] = useState(1)
  const [opts, setOpts] = useState<Record<string, string[]>>({})
  const [note, setNote] = useState('')
  const [fav, setFav] = useState(false)
  const [confirm, setConfirm] = useState<{ from: string; pending: () => void } | null>(null)
  const addLine = useCartStore((s) => s.addLine)
  const cartCount = useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0))
  const cartSubtotal = useCartStore((s) => s.lines.reduce((a, l) => a + l.unitPrice * l.qty, 0))

  const openItem = (it: MenuItem) => {
    setSelected(it)
    setQty(1)
    setNote('')
    const init: Record<string, string[]> = {}
    it.modifiers?.forEach((g) => {
      if (g.required && g.options[0]) init[g.id] = [g.options[0].id]
    })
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
      g.options.forEach((o) => {
        if (chosen.includes(o.id)) e += o.extra
      })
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
    const optionsSummary = (selected.modifiers || [])
      .flatMap((g) => g.options.filter((o) => (opts[g.id] || []).includes(o.id)).map((o) => o.name))
      .join(', ')
    const unitPrice = +(selected.price + extras).toFixed(2)
    const key = `${selected.id}|${optionIds.sort().join(',')}|${note.trim()}`
    const res = addLine(
      {
        key,
        itemId: selected.id,
        restaurantId: r.id,
        restaurantName: r.name,
        name: selected.name,
        qty,
        selectedOptionIds: optionIds,
        optionsSummary,
        note: note.trim() || undefined,
        unitPrice,
      },
      { force },
    )
    if (res.needsConfirm) {
      setConfirm({ from: res.fromRestaurant || 'otro restaurante', pending: () => doAdd(true) })
      return
    }
    setSelected(null)
    setConfirm(null)
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <Skeleton className="h-52 rounded-card" />
        <Skeleton className="h-28 rounded-card" />
        <Skeleton className="h-28 rounded-card" />
      </div>
    )
  }

  if (isError || !r) {
    return (
      <div className="mx-auto max-w-3xl p-4 md:p-8">
        <ErrorState
          title="No pudimos abrir el restaurante"
          message="Hubo un problema al cargar la información. Inténtalo de nuevo."
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <div className="pb-24 md:pb-10">
      <div className="relative h-48 w-full bg-app-elevated md:h-64" style={{ background: `center/cover url(${r.cover})` }}>
        <div className="absolute inset-0 bg-gradient-to-t from-app-bg via-app-bg/35 to-transparent" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setFav((v) => !v)}
          aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          aria-pressed={fav}
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-app-border-strong bg-app-surface/90 text-app-accent backdrop-blur-md transition-colors hover:border-app-accent"
        >
          <GoHeartIcon size={18} className={fav ? 'fill-current' : undefined} />
        </button>
      </div>

      <div className="relative mx-auto -mt-10 max-w-5xl space-y-6 p-4 md:p-8">
        <Card className="space-y-3 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl text-app-text md:text-3xl">{r.name}</h1>
                {!r.isOpen && <Badge tone="danger">Cerrado</Badge>}
                {r.promo && <Badge tone="accent">{r.promo}</Badge>}
              </div>
              <p className="text-sm text-app-muted">
                {r.cuisine.join(' · ')} · {r.hours}
              </p>
            </div>
            <div className="space-y-1 text-left sm:text-right text-sm">
              <div className="inline-flex items-center gap-1 font-semibold text-app-text">
                <Star size={14} className="text-app-accent fill-current" aria-hidden="true" />
                <span>{r.rating}</span>
                <span className="font-normal text-app-muted">({r.reviewsCount})</span>
              </div>
              <div className="text-app-muted">
                {r.etaMin}-{r.etaMax} min · {r.deliveryFee === 0 ? 'Envío gratis' : formatMoney(r.deliveryFee)}
              </div>
            </div>
          </div>
          {!r.isOpen && (
            <p className="text-sm text-app-danger">
              Este restaurante está cerrado por ahora. Puedes explorar el menú, pero no ordenar.
            </p>
          )}
        </Card>

        {sections.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 md:hidden" aria-label="Secciones del menú">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="shrink-0 rounded-chip border border-app-border bg-app-surface px-3.5 py-1.5 text-xs font-medium text-app-muted hover:text-app-text"
              >
                {s.title}
              </a>
            ))}
          </div>
        )}

        {menuError ? (
          <ErrorState
            title="No pudimos cargar el menú"
            message="Inténtalo de nuevo para ver los platos disponibles."
            onRetry={() => void refetchMenu()}
          />
        ) : (
          <div className="gap-6 md:grid md:grid-cols-[220px,1fr]">
            <nav className="sticky top-24 hidden self-start space-y-1 md:block" aria-label="Categorías del menú">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block rounded-input px-3 py-2 text-sm text-app-muted transition-colors hover:bg-app-surface hover:text-app-text"
                >
                  {s.title}
                </a>
              ))}
            </nav>
            <div className="space-y-8">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-24 space-y-3">
                  <h2 className="font-display text-lg text-app-text">{s.title}</h2>
                  <div className="grid gap-3">
                    {s.items.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        disabled={!r.isOpen}
                        onClick={() => openItem(it)}
                        className="group flex gap-4 rounded-card border border-app-border bg-app-surface p-3.5 text-left shadow-sm transition-colors hover:border-app-border-strong disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <div
                          className="h-20 w-20 shrink-0 rounded-input bg-app-elevated bg-cover bg-center"
                          style={{ backgroundImage: `url(${it.image})` }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-semibold text-app-text">
                            <span className="truncate">{it.name}</span>
                            {it.popular && <Badge tone="accent">Popular</Badge>}
                          </div>
                          <p className="line-clamp-2 text-xs text-app-muted">{it.description}</p>
                          <p className="pt-0.5 text-sm font-semibold text-app-text tabular-nums">{formatMoney(it.price)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-20 left-1/2 z-30 -translate-x-1/2 md:bottom-6">
          <Link
            to="/go/cart"
            className="inline-flex items-center gap-2.5 rounded-chip bg-app-accent px-5 py-3 text-sm font-semibold text-white shadow-accent transition-transform hover:brightness-105 active:scale-95"
          >
            <GoCartIcon size={17} />
            <span>
              Ver carrito · {cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatMoney(cartSubtotal)}
            </span>
          </Link>
        </div>
      )}

      <Sheet open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        {selected && (
          <div className="space-y-5">
            <p className="text-sm text-app-muted">{selected.description}</p>
            {selected.modifiers?.map((g) => (
              <div key={g.id} className="space-y-2.5">
                <div className="text-sm font-semibold text-app-text">
                  {g.title}{' '}
                  {g.required && <span className="text-app-accent">*</span>}{' '}
                  <span className="font-normal text-app-muted">(máx {g.max})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {g.options.map((o) => {
                    const sel = (opts[g.id] || []).includes(o.id)
                    return (
                      <Chip key={o.id} selected={sel} onClick={() => toggleOpt(g.id, o.id, g.max, g.required)}>
                        {o.name}
                        {o.extra ? ` (+${formatMoney(o.extra)})` : ''}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ))}
            <Input
              label="Nota para el restaurante"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej: sin cebolla, salsa aparte"
            />
            <div className="flex items-center justify-between gap-3 border-t border-app-border pt-4">
              <div className="inline-flex items-center gap-2 rounded-chip border border-app-border bg-app-elevated p-1">
                <button
                  type="button"
                  aria-label="Disminuir cantidad"
                  className="grid h-8 w-8 place-items-center rounded-full text-app-text hover:bg-app-surface"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={15} aria-hidden="true" />
                </button>
                <span className="min-w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  className="grid h-8 w-8 place-items-center rounded-full text-app-text hover:bg-app-surface"
                  onClick={() => setQty((q) => q + 1)}
                >
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
              <Button onClick={() => doAdd(false)} disabled={!canAdd || !r.isOpen}>
                Agregar · {formatMoney((selected.price + extras) * qty)}
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title="Cambiar de restaurante">
        {confirm && (
          <div className="space-y-4">
            <p className="text-sm text-app-text">
              Tu carrito tiene productos de <strong>{confirm.from}</strong>. ¿Deseas vaciarlo y empezar con{' '}
              <strong>{r.name}</strong>?
            </p>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => confirm.pending()}>
                Vaciar carrito
              </Button>
              <Button className="flex-1" variant="ghost" onClick={() => setConfirm(null)}>
                Mantener
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
