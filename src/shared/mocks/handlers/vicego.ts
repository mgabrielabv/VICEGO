import { http, HttpResponse, delay } from 'msw'
import { MENUS, RESTAURANTS } from '../../../features/vicego/data'
import { validateCoupon } from '../../../features/vicego/coupons'
import { MSW_RANDOM_ERROR_RATE } from '../../lib/constants'
import type { Order, OrderStatus } from '../../../features/vicego/types'

const orders = new Map<string, Order>()

function maybeFail(url: URL) {
  if (url.searchParams.get('forceError') === '1') return true
  if (url.searchParams.get('forceError') === '0') return false
  return Math.random() < MSW_RANDOM_ERROR_RATE
}

function scheduleProgress(id: string) {
  const seq: OrderStatus[] = ['placed', 'preparing', 'on_the_way', 'delivered']
  let idx = 0
  const tick = () => {
    const o = orders.get(id)
    if (!o) return
    idx += 1
    if (idx < seq.length) {
      const nextStatus = seq[idx]
      if (!nextStatus) return
      o.status = nextStatus
      if (o.status === 'on_the_way') {
        o.courier = { id: 'c1', name: 'Leo', vehicle: 'Moto', rating: 4.9, lat: o.route?.[0]?.[0] ?? 10.64, lng: o.route?.[0]?.[1] ?? -71.61 }
      }
      orders.set(id, { ...o })
      setTimeout(tick, idx === 1 ? 10000 : 15000)
    }
  }
  setTimeout(tick, 10000)
}

export const vicegoHandlers = [
  http.get('/api/restaurants', async ({ request }) => {
    const url = new URL(request.url)
    await delay(300 + Math.random() * 400)
    if (maybeFail(url)) return HttpResponse.json({ message: 'Error simulado' }, { status: 500 })
    const q = (url.searchParams.get('q') || '').toLowerCase()
    const cuisine = url.searchParams.get('cuisine')
    const minRating = Number(url.searchParams.get('minRating') || '0')
    const freeDelivery = url.searchParams.get('freeDelivery') === '1'
    const maxEta = Number(url.searchParams.get('maxEta') || '999')
    const sort = url.searchParams.get('sort') || 'relevance'
    let list = RESTAURANTS.filter((r) => {
      if (q && !`${r.name} ${r.cuisine.join(' ')}`.toLowerCase().includes(q)) return false
      if (cuisine && !r.cuisine.includes(cuisine)) return false
      if (r.rating < minRating) return false
      if (freeDelivery && r.deliveryFee !== 0) return false
      if (r.etaMax > maxEta) return false
      return true
    })
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'time') list = [...list].sort((a, b) => a.etaMax - b.etaMax)
    if (sort === 'delivery') list = [...list].sort((a, b) => a.deliveryFee - b.deliveryFee)
    return HttpResponse.json({ items: list })
  }),

  http.get('/api/restaurants/:id', async ({ params, request }) => {
    await delay(350)
    const url = new URL(request.url)
    if (maybeFail(url)) return HttpResponse.json({ message: 'Error simulado' }, { status: 500 })
    const r = RESTAURANTS.find((x) => x.id === params.id)
    if (!r) return HttpResponse.json({ message: 'No encontrado' }, { status: 404 })
    return HttpResponse.json(r)
  }),

  http.get('/api/restaurants/:id/menu', async ({ params, request }) => {
    await delay(400)
    const url = new URL(request.url)
    if (maybeFail(url)) return HttpResponse.json({ message: 'Error simulado' }, { status: 500 })
    const menu = MENUS[params.id as string]
    if (!menu) return HttpResponse.json({ message: 'No encontrado' }, { status: 404 })
    return HttpResponse.json({ sections: menu })
  }),

  http.post('/api/coupons/validate', async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as { code?: string; subtotal?: number; fee?: number }
    const res = validateCoupon(body.code || '', body.subtotal || 0, body.fee || 0)
    return HttpResponse.json(res)
  }),

  http.post('/api/orders', async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Partial<Order>
    const id = `o-${Date.now()}`
    const r = RESTAURANTS.find((x) => x.id === body.restaurantId)
    const route: [number, number][] = r
      ? [
          [r.lat, r.lng],
          [(r.lat + 10.6427) / 2, (r.lng + -71.6125) / 2],
          [10.6427, -71.6125],
        ]
      : [[10.64, -71.61], [10.6427, -71.6125]]
    const order: Order = {
      id,
      restaurantId: body.restaurantId || '',
      restaurantName: body.restaurantName || r?.name || 'Restaurante',
      lines: body.lines || [],
      subtotal: body.subtotal || 0,
      fee: body.fee || 0,
      discount: body.discount || 0,
      tip: body.tip || 0,
      total: body.total || 0,
      status: 'placed',
      createdAt: new Date().toISOString(),
      address: body.address || 'Dirección guardada',
      payment: body.payment || 'tarjeta',
      route,
    }
    orders.set(id, order)
    scheduleProgress(id)
    return HttpResponse.json(order)
  }),

  http.get('/api/orders', async () => {
    await delay(300)
    return HttpResponse.json({ items: Array.from(orders.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) })
  }),

  http.get('/api/orders/:id', async ({ params }) => {
    await delay(250)
    const o = orders.get(params.id as string)
    if (!o) return HttpResponse.json({ message: 'No encontrado' }, { status: 404 })
    return HttpResponse.json(o)
  }),
]
