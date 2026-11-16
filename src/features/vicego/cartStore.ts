import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartLine } from './types'

type CartState = {
  lines: CartLine[]
  tipPercent: number | 'custom'
  tipCustom: number
  couponCode: string | null
  addLine: (line: CartLine, opts?: { force?: boolean }) => { needsConfirm: boolean; fromRestaurant?: string }
  updateQty: (key: string, qty: number) => void
  removeLine: (key: string) => void
  clear: () => void
  replaceWith: (lines: CartLine[]) => void
  setTipPercent: (v: number | 'custom') => void
  setTipCustom: (v: number) => void
  setCoupon: (code: string | null) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      tipPercent: 10,
      tipCustom: 0,
      couponCode: null,
      addLine: (line, opts) => {
        const { lines } = get()
        const other = lines.find((l) => l.restaurantId !== line.restaurantId)
        if (other && !opts?.force) {
          return { needsConfirm: true, fromRestaurant: other.restaurantName }
        }
        const baseLines = other && opts?.force ? [] : lines
        const existing = baseLines.find((l) => l.key === line.key)
        if (existing) {
          set({ lines: baseLines.map((l) => (l.key === line.key ? { ...l, qty: l.qty + line.qty } : l)) })
        } else {
          set({ lines: [...baseLines, line] })
        }
        return { needsConfirm: false }
      },
      updateQty: (key, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, qty } : l)),
        })),
      removeLine: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [], couponCode: null }),
      replaceWith: (lines) => set({ lines }),
      setTipPercent: (tipPercent) => set({ tipPercent }),
      setTipCustom: (tipCustom) => set({ tipCustom }),
      setCoupon: (couponCode) => set({ couponCode }),
    }),
    { name: 'vice-cart' },
  ),
)

export function calcCartTotals(lines: CartLine[], deliveryFee: number, tipPercent: number | 'custom', tipCustom: number, discount: number, effectiveFee: number) {
  const subtotal = +lines.reduce((a, l) => a + l.unitPrice * l.qty, 0).toFixed(2)
  const tip = tipPercent === 'custom' ? +Math.max(0, tipCustom).toFixed(2) : +((subtotal * tipPercent) / 100).toFixed(2)
  const total = +(subtotal + effectiveFee + tip - discount).toFixed(2)
  return { subtotal, deliveryFee, tip, discount, effectiveFee, total: Math.max(0, total) }
}
