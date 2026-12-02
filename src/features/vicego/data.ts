import { CITY } from '../../shared/lib/constants'
import type { MenuItem, MenuSection, ModifierGroup, Restaurant } from './types'

const cuisines = [
  ['Pizza'],
  ['Burgers'],
  ['Sushi'],
  ['Tacos'],
  ['Arepas'],
  ['Pollo frito'],
  ['Postres'],
  ['Saludable'],
  ['Café'],
  ['Parrilla'],
  ['Empanadas'],
  ['Helados'],
]

const names = [
  'Neon Slice',
  'Vice Burger Club',
  'Sakura Wave',
  'Taco Vice',
  'Arepa Sunset',
  'Crispy Palm',
  'Dulce Retro',
  'Green Glow',
  'Café Mirage',
  'Parrilla Bahía',
  'Empanada 305',
  'Helado Vice',
]

/** Curated stock photography keeps the catalogue feeling alive until real assets arrive. */
const stock = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`

const photoSets: string[][] = [
  // Neon Slice — pizza
  [
    'photo-1513104890138-7c749659a591',
    'photo-1473093295043-cdd812d0e601',
    'photo-1504674900247-0877df9cc836',
    'photo-1466978913421-dad2ebd01d17',
  ],
  // Vice Burger Club — burgers
  [
    'photo-1568901346375-23c9450c58cd',
    'photo-1552332386-f8dd00dc2f85',
    'photo-1550547660-d9450f859349',
    'photo-1466978913421-dad2ebd01d17',
  ],
  // Sakura Wave — sushi
  [
    'photo-1579871494447-9811cf80d66c',
    'photo-1476224203421-9ac39bcb3327',
    'photo-1498837167922-ddd27525d352',
    'photo-1414235077428-338989a2e8c0',
  ],
  // Taco Vice — tacos
  [
    'photo-1551504734-5ee1c4a1479b',
    'photo-1504674900247-0877df9cc836',
    'photo-1466978913421-dad2ebd01d17',
    'photo-1482049016688-2d3e1b311543',
  ],
  // Arepa Sunset — arepas
  [
    'photo-1466978913421-dad2ebd01d17',
    'photo-1482049016688-2d3e1b311543',
    'photo-1504674900247-0877df9cc836',
    'photo-1498837167922-ddd27525d352',
  ],
  // Crispy Palm — fried chicken
  [
    'photo-1562967914-608f82629710',
    'photo-1555939594-58d7cb561ad1',
    'photo-1504674900247-0877df9cc836',
    'photo-1466978913421-dad2ebd01d17',
  ],
  // Dulce Retro — desserts
  [
    'photo-1551024506-0bccd828d307',
    'photo-1565299585323-38d6b0865b47',
    'photo-1563805042-7684c019e1cb',
    'photo-1482049016688-2d3e1b311543',
  ],
  // Green Glow — healthy
  [
    'photo-1546069901-ba9599a7e63c',
    'photo-1498837167922-ddd27525d352',
    'photo-1482049016688-2d3e1b311543',
    'photo-1476224203421-9ac39bcb3327',
  ],
  // Café Mirage — coffee
  [
    'photo-1495474472287-4d71bcdd2085',
    'photo-1517248135467-4c7edcad34c4',
    'photo-1552566626-52f8b828add9',
    'photo-1482049016688-2d3e1b311543',
  ],
  // Parrilla Bahía — grill
  [
    'photo-1544025162-d76694265947',
    'photo-1555939594-58d7cb561ad1',
    'photo-1414235077428-338989a2e8c0',
    'photo-1504674900247-0877df9cc836',
  ],
  // Empanada 305 — empanadas
  [
    'photo-1601050690597-df0568f70950',
    'photo-1504674900247-0877df9cc836',
    'photo-1466978913421-dad2ebd01d17',
    'photo-1482049016688-2d3e1b311543',
  ],
  // Helado Vice — ice cream
  [
    'photo-1563805042-7684c019e1cb',
    'photo-1551024506-0bccd828d307',
    'photo-1565299585323-38d6b0865b47',
    'photo-1482049016688-2d3e1b311543',
  ],
]

const dishPools: Record<string, string[]> = {
  Pizza: ['Margherita Vice', 'Pepperoni Sunset', 'Cuatro Quesos', 'Tropical Hawaiian', 'BBQ Chicken', 'Vegetariana Neón'],
  Burgers: ['Vice Classic', 'Doble Bacon', 'Crispy Chicken', 'BBQ Smash', 'Veggie Glow', 'Mushroom Melt'],
  Sushi: ['California Roll', 'Spicy Tuna Roll', 'Salmón Nigiri', 'Dragon Roll', 'Veggie Maki', 'Rainbow Roll'],
  Tacos: ['Taco al Pastor', 'Baja Fish Taco', 'Carne Asada', 'Pollo Crispy', 'Taco Veggie', 'Quesabirria'],
  Arepas: ['Reina Pepiada', 'Arepa Pelúa', 'Arepa Dominó', 'Arepa Catira', 'Arepa Veggie', 'Arepa Mixta'],
  'Pollo frito': ['Alitas Vice', 'Pollo Crispy', 'Tenders BBQ', 'Combo Familiar', 'Sándwich Crispy', 'Pollo Picante'],
  Postres: ['Cheesecake Retro', 'Brownie Neón', 'Tarta de Limón', 'Tres Leches', 'Cookie Sundae', 'Churros Vice'],
  Saludable: ['Bowl Tropical', 'Ensalada Caesar', 'Poke Verde', 'Wrap de Pollo', 'Bowl Proteico', 'Smoothie Bowl'],
  Café: ['Latte de Coco', 'Cold Brew', 'Cappuccino', 'Matcha Latte', 'Mocha Vice', 'Croissant'],
  Parrilla: ['Churrasco', 'Picanha', 'Costillas BBQ', 'Pollo a la Brasa', 'Lomo Saltado', 'Parrilla Mixta'],
  Empanadas: ['Empanada de Carne', 'Empanada de Queso', 'Empanada de Pollo', 'Empanada Mixta', 'Empanada Veggie', 'Tequeños'],
  Helados: ['Helado de Fresa', 'Copa Vice', 'Sundae de Chocolate', 'Helado de Coco', 'Malteada Retro', 'Banana Split'],
}

const sidePool = ['Papas Vice', 'Aros de Cebolla', 'Ensalada Fresca', 'Yuca Frita', 'Pan de Ajo', 'Salsa Extra']
const drinkPool = ['Limonada de Coco', 'Refresco Helado', 'Té Frío', 'Agua Mineral', 'Malta', 'Jugo Natural']
const dessertPool = ['Brownie', 'Cheesecake', 'Galleta Neón', 'Helado', 'Tarta', 'Flan']

function logoData(label: string, c1: string, c2: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient></defs><rect rx='28' width='120' height='120' fill='url(%23g)'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='22' fill='white'>${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const modSets: Record<string, ModifierGroup[]> = {
  size: [
    { id: 'size', title: 'Tamaño', required: true, max: 1, options: [{ id: 's', name: 'Pequeño', extra: 0 }, { id: 'm', name: 'Mediano', extra: 1.5 }, { id: 'l', name: 'Grande', extra: 3 }] },
  ],
  extras: [
    { id: 'extras', title: 'Extras', required: false, max: 3, options: [{ id: 'cheese', name: 'Queso extra', extra: 1 }, { id: 'bacon', name: 'Tocineta', extra: 1.2 }, { id: 'sauce', name: 'Salsa especial', extra: 0.5 }] },
  ],
  salsa: [
    { id: 'salsa', title: 'Salsas', required: false, max: 2, options: [{ id: 'ajo', name: 'Ajo', extra: 0 }, { id: 'picante', name: 'Picante', extra: 0 }, { id: 'bbq', name: 'BBQ', extra: 0.3 }] },
  ],
  termino: [
    { id: 'term', title: 'Término', required: true, max: 1, options: [{ id: 'mr', name: 'Medio', extra: 0 }, { id: '3/4', name: '3/4', extra: 0 }, { id: 'bien', name: 'Bien cocido', extra: 0 }] },
  ],
}

function item(id: string, name: string, desc: string, price: number, img: string, popular?: boolean, mods: ModifierGroup[] = []): MenuItem {
  return { id, name, description: desc, price, image: img, popular, modifiers: mods }
}

function makeMenu(rid: string, cuisine: string, photos: string[]): MenuSection[] {
  const sections = ['Populares', 'Combos', 'Especiales', 'Bebidas', 'Acompañantes', 'Postres']
  const dishes = dishPools[cuisine] ?? ['Especial de la casa', 'Clásico Vice', 'Sabor de la costa', 'Edición Sunset', 'Receta retro', 'Favorito local']
  return sections.slice(0, 4 + (parseInt(rid.replace(/\D/g, ''), 10) % 3)).map((title, si) => ({
    id: `${rid}-s${si}`,
    title,
    items: Array.from({ length: 8 + si }).map((_, ii) => {
      const mods = [modSets.size, modSets.extras, ...(si % 2 === 0 ? [modSets.salsa] : []), ...(title === 'Especiales' ? [modSets.termino] : [])]
        .flat()
        .filter((g): g is ModifierGroup => Boolean(g))
        .filter((_, idx) => (ii + idx) % 3 !== 0)
        .slice(0, 2)
      const pool = title === 'Bebidas' ? drinkPool : title === 'Acompañantes' ? sidePool : title === 'Postres' ? dessertPool : dishes
      const base = pool[(si * 2 + ii) % pool.length] ?? pool[0]!
      const name =
        title === 'Combos' ? `Combo ${base}` : title === 'Especiales' ? `${base} Especial` : base
      return item(
        `${rid}-i${si}-${ii}`,
        name,
        title === 'Bebidas'
          ? 'Bien frío, listo para acompañar tu pedido.'
          : 'Preparado al momento con ingredientes frescos y el toque Vice.',
        +(6 + ii * 0.75 + si).toFixed(2),
        photos[(si + ii) % photos.length] ?? photos[0]!,
        ii === 0,
        mods,
      )
    }),
  }))
}

export const RESTAURANTS: Restaurant[] = names.map((name, i) => {
  const c1 = ['#FF2E93', '#00E5FF', '#FF8A3D', '#7B2FFF', '#2BFFB0'][i % 5]!
  const c2 = ['#2B0A4A', '#061226', '#FF8A3D', '#FF2E93', '#00E5FF'][i % 5]!
  const photos = (photoSets[i] ?? photoSets[0]!).map((id) => stock(id))
  const cover = photos[0]!
  const logo = logoData(name.slice(0, 2).toUpperCase(), c1, c2)
  return {
    id: `r${i + 1}`,
    name,
    cuisine: cuisines[i]!,
    rating: +(4.2 + (i % 8) * 0.1).toFixed(1),
    reviewsCount: 120 + i * 37,
    etaMin: 15 + (i % 4) * 5,
    etaMax: 25 + (i % 4) * 5,
    deliveryFee: i % 3 === 0 ? 0 : +(1.5 + (i % 3) * 0.75).toFixed(2),
    cover,
    logo,
    lat: CITY.center.lat + (i - 6) * 0.008,
    lng: CITY.center.lng + ((i % 5) - 2) * 0.009,
    isOpen: i % 7 !== 0,
    promo: i % 4 === 0 ? '2x1 en combos' : i % 5 === 0 ? 'Envío gratis hoy' : undefined,
    hours: '10:00 - 22:30',
  }
})

export const MENUS: Record<string, MenuSection[]> = Object.fromEntries(
  RESTAURANTS.map((r, i) => {
    const photos = (photoSets[i] ?? photoSets[0]!).map((id) => stock(id))
    return [r.id, makeMenu(r.id, r.cuisine[0] ?? '', photos)]
  }),
)
