import { beforeEach, describe, expect, it } from 'vitest'
import { loadSavedPaymentMethods, PAYMENT_METHODS_STORAGE_KEY } from './paymentMethods'

describe('saved payment methods', () => {
  beforeEach(() => localStorage.clear())

  it('loads defaults with delivery-compatible payment methods', () => {
    const methods = loadSavedPaymentMethods()

    expect(methods.find((method) => method.isDefault)?.paymentMethod).toBe('TARJETA')
    expect(methods.find((method) => method.kind === 'billetera')?.paymentMethod).toBe(
      'BILLETERA_VICE',
    )
  })

  it('migrates existing local methods to the payment codes used by checkout', () => {
    localStorage.setItem(
      PAYMENT_METHODS_STORAGE_KEY,
      JSON.stringify([
        { id: 'saved-card', kind: 'tarjeta', label: 'Mi tarjeta', detail: '•••• 1234', isDefault: true },
        { id: 'saved-wallet', kind: 'billetera', label: 'Billetera VICE', detail: 'Saldo promocional', isDefault: false },
      ]),
    )

    expect(loadSavedPaymentMethods()).toMatchObject([
      { id: 'saved-card', paymentMethod: 'TARJETA', isDefault: true },
      { id: 'saved-wallet', paymentMethod: 'BILLETERA_VICE', isDefault: false },
    ])
  })

  it('preserves an explicitly empty saved-method list', () => {
    localStorage.setItem(PAYMENT_METHODS_STORAGE_KEY, '[]')

    expect(loadSavedPaymentMethods()).toEqual([])
  })
})
