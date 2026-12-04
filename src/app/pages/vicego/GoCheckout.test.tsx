import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCartStore } from '../../../features/vicego/cartStore'
import { createOrder } from '../../../shared/api/delivery'
import { PAYMENT_METHODS_STORAGE_KEY } from '../../../shared/lib/paymentMethods'
import GoCheckout from './GoCheckout'

vi.mock('../../../shared/api/delivery', () => ({
  createOrder: vi.fn(async () => 'VICE-ORDER-1'),
}))

vi.mock('../../../shared/api/useAddressBook', () => ({
  useAddressBook: () => ({
    addresses: [{ id: 'home', label: 'Casa', line1: 'Av. Principal 123' }],
    addAddress: vi.fn(),
  }),
}))

vi.mock('../../../shared/hooks/useBcvRate', () => ({
  useBcvRate: () => ({ rate: null }),
}))

describe('GoCheckout saved payment selection', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(
      PAYMENT_METHODS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'saved-card',
          kind: 'tarjeta',
          label: 'Mi tarjeta',
          detail: '•••• 1234',
          paymentMethod: 'TARJETA',
          isDefault: true,
        },
        {
          id: 'saved-wallet',
          kind: 'billetera',
          label: 'Billetera VICE',
          detail: 'Saldo promocional',
          paymentMethod: 'BILLETERA_VICE',
          isDefault: false,
        },
      ]),
    )
    useCartStore.setState({
      lines: [
        {
          key: 'line-1',
          itemId: 'item-1',
          restaurantId: 'restaurant-1',
          restaurantName: 'Comercio Uno',
          name: 'Arepa',
          qty: 1,
          selectedOptionIds: [],
          optionsSummary: '',
          unitPrice: 5,
        },
      ],
      tipPercent: 0,
      tipCustom: 0,
      couponCode: null,
    })
    vi.mocked(createOrder).mockClear()
  })

  it('submits the saved method selected in checkout', async () => {
    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <GoCheckout />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('radio', { name: /Billetera VICE/ }))
    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/ }))

    await waitFor(() => {
      expect(createOrder).toHaveBeenCalledWith(
        expect.objectContaining({ payment: 'BILLETERA_VICE' }),
      )
    })
  })
})
