import type { PaymentMethod } from '../api/delivery'

export type SavedPaymentMethod = {
  id: string
  kind: 'tarjeta' | 'efectivo' | 'billetera'
  label: string
  detail: string
  paymentMethod: PaymentMethod
  isDefault: boolean
}

export const PAYMENT_METHODS_STORAGE_KEY = 'vice-payments'

const defaultMethods: SavedPaymentMethod[] = [
  {
    id: 'pm-card',
    kind: 'tarjeta',
    label: 'Tarjeta Visa',
    detail: '•••• 4242',
    paymentMethod: 'TARJETA',
    isDefault: true,
  },
  {
    id: 'pm-wallet',
    kind: 'billetera',
    label: 'Billetera VICE',
    detail: 'Saldo promocional',
    paymentMethod: 'BILLETERA_VICE',
    isDefault: false,
  },
  {
    id: 'pm-cash',
    kind: 'efectivo',
    label: 'Efectivo',
    detail: 'Pago al recibir o llegar',
    paymentMethod: 'EFECTIVO',
    isDefault: false,
  },
]

const paymentMethods: readonly PaymentMethod[] = [
  'PAGO_MOVIL',
  'ZELLE',
  'EFECTIVO',
  'TARJETA',
  'BINANCE_PAY',
  'BILLETERA_VICE',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function legacyPaymentMethod(kind: unknown): PaymentMethod | null {
  if (kind === 'tarjeta') return 'TARJETA'
  if (kind === 'efectivo') return 'EFECTIVO'
  if (kind === 'billetera') return 'BILLETERA_VICE'
  return null
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === 'string' && paymentMethods.some((method) => method === value)
}

function parseSavedMethod(value: unknown): SavedPaymentMethod | null {
  if (!isRecord(value)) return null

  const paymentMethod =
    isPaymentMethod(value.paymentMethod)
      ? value.paymentMethod
      : legacyPaymentMethod(value.kind)

  if (
    typeof value.id !== 'string' ||
    typeof value.label !== 'string' ||
    typeof value.detail !== 'string' ||
    paymentMethod === null
  ) {
    return null
  }

  const kind =
    value.kind === 'tarjeta' || value.kind === 'efectivo' || value.kind === 'billetera'
      ? value.kind
      : paymentMethod === 'TARJETA'
        ? 'tarjeta'
        : paymentMethod === 'EFECTIVO'
          ? 'efectivo'
          : 'billetera'

  return {
    id: value.id,
    kind,
    label: value.label,
    detail: value.detail,
    paymentMethod,
    isDefault: value.isDefault === true,
  }
}

export function loadSavedPaymentMethods(): SavedPaymentMethod[] {
  if (typeof localStorage === 'undefined') return defaultMethods

  try {
    const raw = localStorage.getItem(PAYMENT_METHODS_STORAGE_KEY)
    if (!raw) return defaultMethods

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return defaultMethods
    return parsed.map(parseSavedMethod).filter((method) => method !== null)
  } catch {
    return defaultMethods
  }
}
