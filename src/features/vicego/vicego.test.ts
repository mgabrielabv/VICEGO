import { beforeEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { calcCartTotals, useCartStore } from './cartStore'
import { validateCoupon } from './coupons'
import type { CartLine } from './types'

const addressSchema = z.object({
  label: z.enum(['Casa', 'Trabajo', 'Otro']),
  line1: z.string().min(4, 'Ingresa una dirección válida'),
  notes: z.string().optional(),
})

function line(partial: Partial<CartLine> = {}): CartLine {
  return {
    key: 'i1|',
    itemId: 'i1',
    restaurantId: 'r1',
    restaurantName: 'R1',
    name: 'Item',
    qty: 1,
    selectedOptionIds: [],
    optionsSummary: '',
    unitPrice: 10,
    ...partial,
  }
}

describe('cart store', () => {
  beforeEach(() => {
    localStorage.clear()
    useCartStore.setState({ lines: [], tipPercent: 10, tipCustom: 0, couponCode: null })
  })

  it('adds, edits qty/modifiers by key, and computes totals', () => {
    const s = useCartStore.getState()
    const r = s.addLine(line({ key: 'i1|s', selectedOptionIds: ['s'], optionsSummary: 'Pequeño', unitPrice: 10, qty: 2 }))
    expect(r.needsConfirm).toBe(false)
    expect(useCartStore.getState().lines).toHaveLength(1)
    expect(useCartStore.getState().lines[0]?.qty).toBe(2)
    // same key merges qty
    useCartStore.getState().addLine(line({ key: 'i1|s', selectedOptionIds: ['s'], unitPrice: 10, qty: 1 }))
    expect(useCartStore.getState().lines[0]?.qty).toBe(3)
    // different modifiers -> different line
    useCartStore.getState().addLine(line({ key: 'i1|m', selectedOptionIds: ['m'], optionsSummary: 'Mediano', unitPrice: 11.5, qty: 1 }))
    expect(useCartStore.getState().lines).toHaveLength(2)
    useCartStore.getState().updateQty('i1|s', 1)
    expect(useCartStore.getState().lines.find((l) => l.key === 'i1|s')?.qty).toBe(1)
    const totals = calcCartTotals(useCartStore.getState().lines, 2, 10, 0, 0, 2)
    // (10*1 + 11.5*1)=21.5 subtotal, tip 2.15, total 25.65
    expect(totals.subtotal).toBe(21.5)
    expect(totals.tip).toBeCloseTo(2.15, 2)
    expect(totals.total).toBeCloseTo(25.65, 2)
  })

  it('requires confirm when switching restaurant and can replace', () => {
    useCartStore.getState().addLine(line({ restaurantId: 'r1', restaurantName: 'R1' }))
    const r = useCartStore.getState().addLine(line({ key: 'x', itemId: 'x', restaurantId: 'r2', restaurantName: 'R2' }))
    expect(r.needsConfirm).toBe(true)
    expect(r.fromRestaurant).toBe('R1')
    expect(useCartStore.getState().lines).toHaveLength(1)
    useCartStore.getState().addLine(line({ key: 'x', itemId: 'x', restaurantId: 'r2', restaurantName: 'R2' }), { force: true })
    expect(useCartStore.getState().lines).toHaveLength(1)
    expect(useCartStore.getState().lines[0]?.restaurantId).toBe('r2')
  })
})

describe('coupons', () => {
  it('applies VICE10 and GOFREE and rejects invalid', () => {
    const v = validateCoupon('VICE10', 50, 3)
    expect(v.ok).toBe(true)
    if (v.ok) {
      expect(v.discount).toBe(5)
      expect(v.deliveryFee).toBe(3)
    }
    const g = validateCoupon('gofree', 50, 3)
    expect(g.ok).toBe(true)
    if (g.ok) {
      expect(g.discount).toBe(0)
      expect(g.deliveryFee).toBe(0)
    }
    const bad = validateCoupon('NOPE', 50, 3)
    expect(bad.ok).toBe(false)
  })
})

describe('address validation (Zod)', () => {
  it('validates address fields', () => {
    expect(addressSchema.safeParse({ label: 'Casa', line1: 'Av. 1 con calle 2' }).success).toBe(true)
    expect(addressSchema.safeParse({ label: 'Casa', line1: 'abc' }).success).toBe(false)
  })
})
