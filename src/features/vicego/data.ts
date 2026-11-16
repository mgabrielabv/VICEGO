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

function svgData(label: string, c1: string, c2: string, emoji: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient></defs><rect width='600' height='360' fill='url(%23g)'/><text x='50%' y='46%' dominant-baseline='middle' text-anchor='middle' font-size='72'>${emoji}</text><text x='50%' y='72%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='34' fill='white' opacity='0.95'>${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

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

function makeMenu(rid: string, base: string, cover: string): MenuSection[] {
  const sections = ['Populares', 'Combos', 'Especiales', 'Bebidas', 'Acompañantes', 'Postres']
  return sections.slice(0, 4 + (parseInt(rid.replace(/\D/g, ''), 10) % 3)).map((title, si) => ({
    id: `${rid}-s${si}`,
    title,
    items: Array.from({ length: 8 + si }).map((_, ii) => {
      const mods = [modSets.size, modSets.extras, ...(si % 2 === 0 ? [modSets.salsa] : []), ...(title === 'Especiales' ? [modSets.termino] : [])]
        .flat()
        .filter((g): g is ModifierGroup => Boolean(g))
        .filter((_, idx) => (ii + idx) % 3 !== 0)
        .slice(0, 2)
      return item(
        `${rid}-i${si}-${ii}`,
        `${base} ${title} ${ii + 1}`,
        'Preparado al momento con ingredientes frescos y el toque Vice.',
        +(6 + ii * 0.75 + si).toFixed(2),
        cover,
        ii === 0,
        mods,
      )
    }),
  }))
}

export const RESTAURANTS: Restaurant[] = names.map((name, i) => {
  const c1 = ['#FF2E93', '#00E5FF', '#FF8A3D', '#7B2FFF', '#2BFFB0'][i % 5]!
  const c2 = ['#2B0A4A', '#061226', '#FF8A3D', '#FF2E93', '#00E5FF'][i % 5]!
  const emoji = ['🍕', '🍔', '🍣', '🌮', '🫓', '🍗', '🍰', '🥗', '☕', '🥩', '🥟', '🍨'][i]!
  const cover = svgData(name, c1, c2, emoji)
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
  RESTAURANTS.map((r) => [r.id, makeMenu(r.id, r.name.split(' ')[0] ?? r.name, r.cover)]),
)
