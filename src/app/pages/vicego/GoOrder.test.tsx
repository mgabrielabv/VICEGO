import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Order } from '../../../features/vicego/types'
import { cancelOrder, fetchOrder, rateOrder } from '../../../shared/api/delivery'
import GoOrder from './GoOrder'

vi.mock('../../../shared/api/delivery', () => ({
  cancelOrder: vi.fn(),
  fetchOrder: vi.fn(),
  rateOrder: vi.fn(),
}))

vi.mock('../../../shared/hooks/useBcvRate', () => ({
  useBcvRate: () => ({ rate: null }),
}))

const activeOrder: Order = {
  id: 'VICE-ORDER-1',
  restaurantId: 'restaurant-1',
  restaurantName: 'Comercio Uno',
  lines: [],
  subtotal: 5,
  fee: 1,
  discount: 0,
  tip: 0,
  total: 6,
  status: 'placed',
  createdAt: '2026-12-04T00:00:00.000Z',
  address: 'Av. Principal 123',
  payment: 'Tarjeta',
  route: [],
}

describe('GoOrder cancellation', () => {
  let order: Order
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    order = { ...activeOrder }
    vi.mocked(fetchOrder).mockImplementation(async () => order)
    vi.mocked(cancelOrder).mockImplementation(async () => {
      order = { ...order, status: 'cancelled' }
    })
    vi.mocked(rateOrder).mockResolvedValue()
  })

  afterEach(() => queryClient.clear())

  it('lets the customer confirm cancellation of an active order', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter
          initialEntries={['/go/order/VICE-ORDER-1']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/go/order/:id" element={<GoOrder />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await screen.findByRole('button', { name: 'Cancelar pedido' })
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sí, cancelar pedido' }))

    await waitFor(() => expect(cancelOrder).toHaveBeenCalledWith('VICE-ORDER-1'))
    await waitFor(() => expect(screen.getAllByText('Este pedido fue cancelado.').length).toBeGreaterThan(0))
  })
})
