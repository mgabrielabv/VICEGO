import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MENUS, RESTAURANTS } from '../../features/vicego/data'
import { execute } from './client'
import { bootstrapCatalog, cancelOrder } from './delivery'

vi.mock('./client', () => ({
  execute: vi.fn(async () => ({})),
  withDeliveryAccess: (operation: () => Promise<unknown>) => operation(),
}))

describe('bootstrapCatalog', () => {
  beforeEach(() => {
    vi.mocked(execute).mockClear()
  })

  it('envía los menús al backend en el contrato de CREAR_COMERCIO', async () => {
    await bootstrapCatalog()

    for (const restaurant of RESTAURANTS) {
      const call = vi
        .mocked(execute)
        .mock.calls.find(
          ([service, action, params]) =>
            service === 'delivery' &&
            action === 'CREAR_COMERCIO' &&
            params?.nombre === restaurant.name,
        )
      const expectedMenu = (MENUS[restaurant.id] ?? []).flatMap((section) =>
        section.items.map((item) => ({
          sku: item.id,
          nombre: item.name,
          categoria: section.title,
          precio_usd: item.price.toFixed(2),
          disponible: true,
        })),
      )

      expect(call?.[2]?.menu_embebido).toEqual(expectedMenu)
    }
  })
})

describe('cancelOrder', () => {
  it('cancels the signed-in customer order through its own-order action', async () => {
    vi.mocked(execute).mockClear()

    await cancelOrder('VICE-ORDER-1')

    expect(execute).toHaveBeenCalledWith('delivery', 'CANCELAR_MI_PEDIDO', {
      codigo_pedido: 'VICE-ORDER-1',
    })
  })
})
