import type { CouponResult } from './types'

export function validateCoupon(codeRaw: string, subtotal: number, fee: number): CouponResult & { discount: number; deliveryFee: number } {
  const code = codeRaw.trim().toUpperCase()
  if (!code) return { ok: false, message: 'Ingresa un cupón', discount: 0, deliveryFee: fee }
  if (code === 'VICE10') {
    const discount = +(subtotal * 0.1).toFixed(2)
    return { ok: true, code, type: 'percent', value: 10, discount, deliveryFee: fee }
  }
  if (code === 'GOFREE') {
    return { ok: true, code, type: 'free_delivery', value: fee, discount: 0, deliveryFee: 0 }
  }
  return { ok: false, message: 'Cupón inválido', discount: 0, deliveryFee: fee }
}
