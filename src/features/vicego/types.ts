export type Id = string

export interface Restaurant {
  id: Id
  name: string
  cuisine: string[]
  rating: number
  reviewsCount: number
  etaMin: number
  etaMax: number
  deliveryFee: number
  cover: string
  logo: string
  lat: number
  lng: number
  isOpen: boolean
  promo?: string
  hours: string
  /** Menú resuelto por el adaptador (embebido del backend o catálogo demo). */
  menu?: MenuSection[]
}

export interface MenuItem {
  id: Id
  name: string
  description: string
  price: number
  image: string
  popular?: boolean
  modifiers?: ModifierGroup[]
}

export interface ModifierGroup {
  id: Id
  title: string
  required: boolean
  max: number
  options: { id: Id; name: string; extra: number }[]
}

export interface MenuSection {
  id: Id
  title: string
  items: MenuItem[]
}

export type CartLine = {
  key: string
  itemId: Id
  restaurantId: Id
  restaurantName: string
  name: string
  qty: number
  selectedOptionIds: Id[]
  optionsSummary: string
  note?: string
  unitPrice: number
}

export type OrderStatus = 'placed' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled'

export interface Courier {
  id: Id
  name: string
  vehicle: string
  rating: number
  lat: number
  lng: number
}

export interface Order {
  id: Id
  restaurantId: Id
  restaurantName: string
  lines: CartLine[]
  subtotal: number
  fee: number
  discount: number
  tip: number
  total: number
  status: OrderStatus
  courier?: Courier
  createdAt: string
  address: string
  payment: string
  route?: [number, number][]
}

export type CouponResult =
  | { ok: true; code: string; type: 'percent' | 'free_delivery'; value: number }
  | { ok: false; message: string }
