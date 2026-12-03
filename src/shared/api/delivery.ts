import { RESTAURANTS, MENUS } from '../../features/vicego/data'
import type {
  CartLine,
  MenuItem,
  MenuSection,
  Order,
  OrderStatus,
  Restaurant,
} from '../../features/vicego/types'
import type { Address } from '../../features/viceRides/types'
import { CITY } from '../lib/constants'
import { execute, withDeliveryAccess } from './client'
import {
  hashString,
  isoDate,
  listOf,
  moneyString,
  numberValue,
  stringId,
  uniqueCode,
} from './normalize'

/** Métodos de pago aceptados por el contrato `pago.metodo_pago`. */
export type PaymentMethod = 'PAGO_MOVIL' | 'ZELLE' | 'EFECTIVO' | 'TARJETA' | 'BINANCE_PAY'

export const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; detail: string }[] = [
  { value: 'TARJETA', label: 'Tarjeta', detail: 'Débito o crédito internacional' },
  { value: 'EFECTIVO', label: 'Efectivo', detail: 'Pago al recibir el pedido' },
  { value: 'PAGO_MOVIL', label: 'Pago Móvil', detail: 'Transferencia bancaria venezolana' },
  { value: 'ZELLE', label: 'Zelle', detail: 'Transferencia en USD' },
  { value: 'BINANCE_PAY', label: 'Binance Pay', detail: 'Pago con USDT' },
]

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  TARJETA: 'Tarjeta',
  EFECTIVO: 'Efectivo',
  PAGO_MOVIL: 'Pago Móvil',
  ZELLE: 'Zelle',
  BINANCE_PAY: 'Binance Pay',
}

export function paymentLabel(payment: string): string {
  return PAYMENT_LABELS[payment as PaymentMethod] ?? payment
}

type ItemMenuDoc = {
  sku?: unknown
  nombre?: unknown
  categoria?: unknown
  precio_usd?: unknown
  disponible?: unknown
}

type ComercioDoc = {
  _id?: unknown
  id?: unknown
  nombre?: unknown
  categoria?: unknown
  entidad_federal?: unknown
  ciudad?: unknown
  zona?: unknown
  direccion?: unknown
  activo?: unknown
  menu_embebido?: ItemMenuDoc[]
}

type PedidoDoc = {
  _id?: unknown
  id?: unknown
  codigo_pedido?: unknown
  nombre_comercio?: unknown
  comercio_id?: unknown
  estado_pedido?: unknown
  items_embebidos?: {
    sku?: unknown
    nombre?: unknown
    cantidad?: unknown
    precio_unitario_usd?: unknown
    subtotal_usd?: unknown
  }[]
  montos_embebidos?: {
    subtotal_items_usd?: unknown
    tarifa_envio_usd?: unknown
    descuento_usd?: unknown
    monto_total_usd?: unknown
  }
  pago_embebido?: {
    metodo_pago?: unknown
    moneda?: unknown
    monto_pagado?: unknown
    estado_pago?: unknown
  }
  zona_destino?: unknown
  zona_origen?: unknown
  ciudad?: unknown
  created_at?: unknown
  updated_at?: unknown
  fechas_embebidas?: {
    fecha_solicitud?: unknown
    fecha_entrega?: unknown
    fecha_cancelacion?: unknown
  }
}

const ORDER_STATUS: Record<string, OrderStatus> = {
  SOLICITADO: 'placed',
  EN_CURSO: 'on_the_way',
  COMPLETADO: 'delivered',
  CANCELADO: 'cancelled',
}

const normalizeName = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const fallbackSeed = (key: string) => {
  const index = hashString(key) % RESTAURANTS.length
  return RESTAURANTS[index] ?? RESTAURANTS[0]!
}

const seedByName = (name: string) => {
  const wanted = normalizeName(name)
  return RESTAURANTS.find((restaurant) => normalizeName(restaurant.name) === wanted)
}

const coordsFromId = (id: string): [number, number] => {
  const hash = hashString(id)
  const angle = ((hash % 360) * Math.PI) / 180
  const radius = 0.012 + ((hash >>> 8) % 80) / 2000
  return [
    +(CITY.center.lat + Math.sin(angle) * radius).toFixed(5),
    +(CITY.center.lng + Math.cos(angle) * radius).toFixed(5),
  ]
}

const routeBetween = (from: [number, number], to: [number, number]): [number, number][] => [
  from,
  [(from[0] + to[0]) / 2 + 0.003, (from[1] + to[1]) / 2 - 0.002],
  to,
]

function fallbackMenu(restaurant: Restaurant, seedKey: string): MenuSection[] {
  const seed = seedByName(restaurant.name) ?? fallbackSeed(seedKey)
  const sections = MENUS[seed.id] ?? []
  // Clonamos para que la UI nunca mute el catálogo compartido.
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) => ({ ...item })),
  }))
}

function menuFromCommerce(doc: ComercioDoc, restaurant: Restaurant): MenuSection[] {
  const embedded = Array.isArray(doc.menu_embebido) ? doc.menu_embebido : []
  if (embedded.length === 0) return fallbackMenu(restaurant, restaurant.id)

  const items: MenuItem[] = embedded.map((entry, index) => ({
    id:
      typeof entry.sku === 'string' && entry.sku.length > 0
        ? entry.sku
        : `${restaurant.id}-item-${index}`,
    name: typeof entry.nombre === 'string' ? entry.nombre : 'Producto',
    description:
      typeof entry.categoria === 'string' ? entry.categoria : 'Disponible en este comercio',
    price: numberValue(entry.precio_usd),
    image: restaurant.cover,
    popular: index === 0,
  }))

  return [{ id: `${restaurant.id}-menu`, title: 'Menú', items }]
}

/** Convierte un `ComercioDoc` de MongoDB en el modelo de presentación de ViceGO. */
export function comercioToRestaurant(doc: ComercioDoc): Restaurant {
  const name = typeof doc.nombre === 'string' && doc.nombre.length > 0 ? doc.nombre : 'Comercio'
  const id = stringId(doc._id ?? doc.id, name)
  const seed = seedByName(name)
  const fallback = seed ?? fallbackSeed(id)
  const hash = hashString(id)
  const [lat, lng] = coordsFromId(id)
  const category =
    typeof doc.categoria === 'string' && doc.categoria.length > 0
      ? doc.categoria
      : (fallback.cuisine[0] ?? 'General')

  const restaurant: Restaurant = {
    id,
    name,
    cuisine: seed ? seed.cuisine : [category, ...fallback.cuisine.slice(0, 1)],
    rating: seed ? seed.rating : +(4.2 + (hash % 8) / 10).toFixed(1),
    reviewsCount: seed ? seed.reviewsCount : 120 + (hash % 900),
    etaMin: seed ? seed.etaMin : 15 + (hash % 10),
    etaMax: seed ? seed.etaMax : 25 + (hash % 15),
    deliveryFee: seed ? seed.deliveryFee : +(((hash >>> 4) % 4) * 0.5).toFixed(2),
    cover: seed ? seed.cover : fallback.cover,
    logo: seed ? seed.logo : fallback.logo,
    lat,
    lng,
    isOpen: doc.activo !== false,
    hours: seed?.hours ?? '10:00 - 22:30',
    ...(seed?.promo === undefined ? {} : { promo: seed.promo }),
  }

  return { ...restaurant, menu: menuFromCommerce(doc, restaurant) }
}

/** Menú de un comercio ya mapeado (lo usa la página de restaurante). */
export function menuForRestaurant(restaurant: Restaurant): MenuSection[] {
  return restaurant.menu ?? fallbackMenu(restaurant, restaurant.id)
}

export async function fetchCommerces(limite = 50): Promise<Restaurant[]> {
  const data = await withDeliveryAccess(() =>
    execute<unknown>('delivery', 'LISTAR_COMERCIOS_ACTIVOS', { limite }),
  )
  return listOf<ComercioDoc>(data).map(comercioToRestaurant)
}

/**
 * El backend no expone una consulta por `_id`: el detalle se resuelve listando
 * los comercios activos. El catálogo demo es pequeño, así que es suficiente.
 */
export async function fetchRestaurant(id: string): Promise<Restaurant | null> {
  const commerces = await fetchCommerces(100)
  return commerces.find((restaurant) => restaurant.id === id) ?? null
}

export type CatalogSeedResult = { created: number }

/**
 * Carga el catálogo demo en MongoDB usando `CREAR_COMERCIO`.
 * Solo un `Superusuario` puede ejecutarlo; el error se propaga a la UI.
 */
export async function bootstrapCatalog(): Promise<CatalogSeedResult> {
  let created = 0
  for (const restaurant of RESTAURANTS) {
    const menu_embebido = (MENUS[restaurant.id] ?? []).flatMap((section) =>
      section.items.map((item) => ({
        sku: item.id,
        nombre: item.name,
        categoria: section.title,
        precio_usd: moneyString(item.price),
        disponible: true,
      })),
    )
    await execute('delivery', 'CREAR_COMERCIO', {
      nombre: restaurant.name,
      categoria: restaurant.cuisine[0] ?? 'General',
      entidad_federal: 'Zulia',
      ciudad: CITY.name,
      zona: CITY.name,
      direccion: `${CITY.name}, ${CITY.country}`,
      menu_embebido,
    })
    created += 1
  }
  return { created }
}

export type CreateOrderInput = {
  restaurantId: string
  restaurantName: string
  lines: CartLine[]
  subtotal: number
  fee: number
  discount: number
  tip: number
  total: number
  address: string
  payment: PaymentMethod
  instructions?: string
}

/** Crea el pedido con el contrato exacto de `CREAR_PEDIDO`. */
export async function createOrder(input: CreateOrderInput): Promise<string> {
  const codigo = uniqueCode('VICE')
  const data = await withDeliveryAccess(() =>
    execute<{ codigo_pedido?: string; id?: string }>('delivery', 'CREAR_PEDIDO', {
      codigo_pedido: codigo,
      comercio_nombre: input.restaurantName,
      items: input.lines.map((line) => ({
        sku: line.itemId,
        nombre: line.name,
        categoria: 'ViceGO',
        cantidad: line.qty,
        precio_unitario_usd: moneyString(line.unitPrice),
        subtotal_usd: moneyString(line.unitPrice * line.qty),
      })),
      montos: {
        subtotal_items_usd: moneyString(input.subtotal),
        tarifa_envio_usd: moneyString(input.fee),
        descuento_usd: moneyString(input.discount),
        monto_total_usd: moneyString(input.total),
      },
      pago: {
        metodo_pago: input.payment,
        moneda: 'USD',
        monto_pagado: moneyString(input.total),
        estado_pago: 'PENDIENTE',
      },
      ciudad: CITY.name,
      zona_destino: input.address,
      zona_origen: input.restaurantName,
    }),
  )
  return data.codigo_pedido ?? data.id ?? codigo
}

function courierFor(restaurantId: string, route: [number, number][]) {
  const names = ['Leo', 'María', 'Carlos', 'Ana', 'Jesús']
  const vehicles = ['Moto Yamaha', 'Moto Honda', 'Scooter eléctrico']
  const hash = hashString(`courier:${restaurantId}`)
  const position = route[0] ?? [CITY.center.lat, CITY.center.lng]
  return {
    id: `courier-${hash.toString(16)}`,
    name: names[hash % names.length] ?? 'Leo',
    vehicle: vehicles[(hash >>> 3) % vehicles.length] ?? 'Moto',
    rating: +(4.5 + ((hash >>> 5) % 5) / 10).toFixed(1),
    lat: position[0],
    lng: position[1],
  }
}

/** Convierte un `PedidoDoc` al modelo de la UI. */
export function pedidoToOrder(doc: PedidoDoc): Order {
  const id = stringId(doc.codigo_pedido ?? doc._id ?? doc.id, 'pedido')
  const restaurantId = stringId(doc.comercio_id, id)
  const restaurantName =
    typeof doc.nombre_comercio === 'string' && doc.nombre_comercio.length > 0
      ? doc.nombre_comercio
      : seedByName(restaurantId)?.name ?? 'Restaurante'
  const status = ORDER_STATUS[String(doc.estado_pedido ?? '')] ?? 'placed'
  const restaurantCoords = coordsFromId(restaurantId)
  const route = routeBetween(restaurantCoords, [CITY.center.lat, CITY.center.lng])
  const createdAt = isoDate(
    doc.fechas_embebidas?.fecha_solicitud ?? doc.created_at ?? doc.updated_at,
  )

  const lines: CartLine[] = (doc.items_embebidos ?? []).map((entry, index) => {
    const name = typeof entry.nombre === 'string' ? entry.nombre : 'Producto'
    const qty = Math.max(1, Math.round(numberValue(entry.cantidad, 1)))
    return {
      key: `${id}-${index}`,
      itemId: typeof entry.sku === 'string' ? entry.sku : `${id}-${index}`,
      restaurantId,
      restaurantName,
      name,
      qty,
      selectedOptionIds: [],
      optionsSummary: '',
      unitPrice: numberValue(entry.precio_unitario_usd),
    }
  })

  const montos = doc.montos_embebidos ?? {}
  const subtotal = numberValue(montos.subtotal_items_usd)
  const fee = numberValue(montos.tarifa_envio_usd)
  const discount = numberValue(montos.descuento_usd)
  const total = numberValue(montos.monto_total_usd, subtotal + fee - discount)
  const address =
    typeof doc.zona_destino === 'string' && doc.zona_destino.length > 0
      ? doc.zona_destino
      : 'Dirección de entrega'

  return {
    id,
    restaurantId,
    restaurantName,
    lines,
    subtotal,
    fee,
    discount,
    tip: 0,
    total,
    status,
    createdAt,
    address,
    payment: paymentLabel(String(doc.pago_embebido?.metodo_pago ?? '')),
    route,
    ...(status === 'on_the_way' ? { courier: courierFor(restaurantId, route) } : {}),
  }
}

export async function fetchOrders(limite = 50): Promise<Order[]> {
  const data = await withDeliveryAccess(() =>
    execute<unknown>('delivery', 'LISTAR_MIS_PEDIDOS', { limite }),
  )
  return listOf<PedidoDoc>(data).map(pedidoToOrder)
}

export async function fetchOrder(codigoPedido: string): Promise<Order> {
  const data = await withDeliveryAccess(() =>
    execute<PedidoDoc>('delivery', 'OBTENER_PEDIDO', { codigo_pedido: codigoPedido }),
  )
  return pedidoToOrder(data)
}

export async function rateOrder(codigoPedido: string, rating: number): Promise<void> {
  await withDeliveryAccess(() =>
    execute('delivery', 'CALIFICAR_PEDIDO', {
      codigo_pedido: codigoPedido,
      calificacion_pedido: rating,
    }),
  )
}

type DireccionDoc = { etiqueta?: unknown; zona?: unknown; direccion?: unknown }

/** Convierte las direcciones del backend a la forma usada por los mapas. */
export function deliveryAddressToAddress(doc: DireccionDoc, index: number): Address {
  const line1 =
    typeof doc.direccion === 'string' && doc.direccion.length > 0
      ? doc.direccion
      : 'Dirección de entrega'
  const label = typeof doc.etiqueta === 'string' && doc.etiqueta.length > 0 ? doc.etiqueta : 'Otro'
  const hash = hashString(`${label}:${line1}:${index}`)
  const angle = ((hash % 360) * Math.PI) / 180
  const radius = 0.008 + ((hash >>> 8) % 60) / 3000
  return {
    id: `remote-${hash.toString(16)}`,
    label: label === 'Casa' || label === 'Trabajo' ? label : 'Otro',
    line1,
    notes: typeof doc.zona === 'string' && doc.zona.length > 0 ? doc.zona : undefined,
    lat: +(CITY.center.lat + Math.sin(angle) * radius).toFixed(5),
    lng: +(CITY.center.lng + Math.cos(angle) * radius).toFixed(5),
  }
}

export async function fetchDeliveryAddresses(): Promise<Address[]> {
  const data = await withDeliveryAccess(() =>
    execute<{ email?: string; direcciones?: DireccionDoc[] }>(
      'delivery',
      'LISTAR_MIS_DIRECCIONES',
    ),
  )
  const direcciones = Array.isArray(data.direcciones) ? data.direcciones : []
  return direcciones.map(deliveryAddressToAddress)
}

/** Sincroniza una dirección local con el backend sin bloquear la UI. */
export async function addDeliveryAddress(address: Address): Promise<void> {
  await withDeliveryAccess(() =>
    execute('delivery', 'AGREGAR_DIRECCION', {
      etiqueta: address.label || 'Otro',
      zona: address.notes || CITY.name,
      direccion: address.line1,
    }),
  )
}
