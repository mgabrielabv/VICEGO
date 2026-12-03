
import { CITY } from '../../shared/lib/constants'
import type {
  MenuItem,
  MenuSection,
  ModifierGroup,
  Restaurant,
} from './types'

// ============================================================
// VICEGO — LEONIDA FOOD CATALOGUE
// GTA VI universe references + original Maracaibo easter eggs.
// Restaurant names marked as local are original fictional venues.
// Menu items and prices are demo content, not official game menus.
// ============================================================

type RestaurantSeed = {
  name: string
  cuisine: string[]
  photos: string[]
  dishes: string[]
  rating: number
  reviews: number
  eta: [number, number]
  fee: number
  promo?: string
  local?: boolean
}

const stock = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

const restaurantSeeds: RestaurantSeed[] = [
  {
    name: 'Burger Shot',
    cuisine: ['Burgers', 'Fast Food'],
    photos: [
      'photo-1568901346375-23c9450c58cd',
      'photo-1550547660-d9450f859349',
      'photo-1552332386-f8dd00dc2f85',
      'photo-1571091718767-18b5b1457add',
    ],
    dishes: [
      'Bleeder Burger',
      'Double Stack',
      'Heart Stopper',
      'Bacon Triple',
      'Chicken Burger',
      'Vegan Shot',
    ],
    rating: 4.8,
    reviews: 1240,
    eta: [15, 25],
    fee: 0,
    promo: 'The Vice City classic · 305',
  },
  {
    name: "Hank's Waffles",
    cuisine: ['Desayunos', 'Waffles'],
    photos: [
      'photo-1562376552-0d160a2f238d',
      'photo-1484723091739-30a097e8f929',
      'photo-1528207776546-365bb710ee93',
      'photo-1495474472287-4d71bcdd2085',
    ],
    dishes: [
      'Hank’s Original Waffles',
      'Blueberry Stack',
      'Strawberry Pancakes',
      'Banana Caramel Waffles',
      'Chicken & Waffles',
      'Sunrise Breakfast',
    ],
    rating: 4.7,
    reviews: 896,
    eta: [20, 30],
    fee: 1.5,
    promo: 'Good morning, Leonida',
  },
  {
    name: "Frank's Waffles",
    cuisine: ['Desayunos', 'Brunch'],
    photos: [
      'photo-1528207776546-365bb710ee93',
      'photo-1504754524776-8f4f37790ca0',
      'photo-1490645935967-10de6ba17061',
      'photo-1484723091739-30a097e8f929',
    ],
    dishes: [
      'Frank’s Big Breakfast',
      'Classic Buttermilk Waffles',
      'French Toast',
      'Bacon & Eggs',
      'Hash Brown Plate',
      'Sunset Pancakes',
    ],
    rating: 4.6,
    reviews: 682,
    eta: [20, 35],
    fee: 1.75,
  },
  {
    name: "Chacey's",
    cuisine: ['Fast Food', 'Pollo'],
    photos: [
      'photo-1562967914-608f82629710',
      'photo-1626082927389-6cd097cdc6ec',
      'photo-1567620832903-9fc6debc209f',
      'photo-1626645738196-c2a7c87a8f58',
    ],
    dishes: [
      'Chacey’s Crispy Chicken',
      'Southern Chicken Sandwich',
      'Golden Chicken Tenders',
      'Spicy Chicken Box',
      'Classic Chicken Wings',
      'Country Chicken Combo',
    ],
    rating: 4.5,
    reviews: 753,
    eta: [15, 25],
    fee: 1.25,
  },
  {
    name: 'Pollo Diablo',
    cuisine: ['Pollo', 'Parrilla'],
    photos: [
      'photo-1532550907401-a500c9a57435',
      'photo-1555939594-58d7cb561ad1',
      'photo-1598103442097-8b74394b95c6',
      'photo-1626645738196-c2a7c87a8f58',
    ],
    dishes: [
      'Diablo Spicy Chicken',
      'Fire Wings',
      'Smoky BBQ Chicken',
      'Cajun Chicken Sandwich',
      'Hot Chicken Tenders',
      'Devil’s Family Box',
    ],
    rating: 4.7,
    reviews: 1034,
    eta: [20, 30],
    fee: 2,
    promo: 'Feel the heat',
  },
  {
    name: 'Marbles',
    cuisine: ['Pizza', 'Fast Food'],
    photos: [
      'photo-1513104890138-7c749659a591',
      'photo-1571407970349-bc81e7e96d47',
      'photo-1579751626657-72bc17010498',
      'photo-1574071318508-1cdbab80d002',
    ],
    dishes: [
      'Marbles Supreme',
      'Pepperoni Deluxe',
      'Four Cheese Pizza',
      'BBQ Chicken Pizza',
      'Hawaiian Sunset',
      'Garlic Cheese Bread',
    ],
    rating: 4.6,
    reviews: 927,
    eta: [20, 35],
    fee: 1.5,
  },
  {
    name: 'Taco Bomb',
    cuisine: ['Mexicana', 'Tacos'],
    photos: [
      'photo-1551504734-5ee1c4a1479b',
      'photo-1565299585323-38d6b0865b47',
      'photo-1552332386-f8dd00dc2f85',
      'photo-1512838243191-e81e8f66f1fd',
    ],
    dishes: [
      'Taco Bomb Supreme',
      'Street Tacos',
      'Baja Fish Tacos',
      'Quesabirria',
      'Loaded Nachos',
      'Chicken Burrito',
    ],
    rating: 4.8,
    reviews: 1185,
    eta: [15, 25],
    fee: 0,
    promo: 'Taco Tuesday · Vice City',
  },
  {
    name: 'Peewees',
    cuisine: ['Hot Dogs', 'Fast Food'],
    photos: [
      'photo-1612392062631-94dd858cba88',
      'photo-1555126634-323283e090fa',
      'photo-1528735602780-2552fd46c7af',
      'photo-1568901346375-23c9450c58cd',
    ],
    dishes: [
      'Peewees Original Dog',
      'Chili Cheese Dog',
      'New York Street Dog',
      'Loaded Fries',
      'Classic Corn Dog',
      'Double Cheese Dog',
    ],
    rating: 4.4,
    reviews: 529,
    eta: [10, 20],
    fee: 1,
  },
  {
    name: 'Robusta Coffee House',
    cuisine: ['Café', 'Postres'],
    photos: [
      'photo-1495474472287-4d71bcdd2085',
      'photo-1501339847302-ac426a4a7cbb',
      'photo-1442512595331-e89e73853f31',
      'photo-1559056199-641a0ac8b55e',
    ],
    dishes: [
      'Robusta Signature Latte',
      'Iced Caramel Coffee',
      'Classic Cappuccino',
      'Vanilla Cold Brew',
      'Quads Chips',
      'Chocolate Croissant',
    ],
    rating: 4.9,
    reviews: 1450,
    eta: [10, 20],
    fee: 0,
    promo: 'Coffee, coast and good vibes',
  },
  {
    name: "Bobby Hurricane's",
    cuisine: ['Burgers', 'Diner'],
    photos: [
      'photo-1550547660-d9450f859349',
      'photo-1568901346375-23c9450c58cd',
      'photo-1552566626-52f8b828add9',
      'photo-1466978913421-dad2ebd01d17',
    ],
    dishes: [
      'Hurricane Classic',
      'Double Smash Burger',
      'Route 305 Melt',
      'American Cheese Fries',
      'Retro Milkshake',
      'Onion Ring Burger',
    ],
    rating: 4.8,
    reviews: 1108,
    eta: [20, 30],
    fee: 1.5,
    promo: 'A classic never goes out of style',
  },

  // ----------------------------------------------------------
  // MARACAIBO — original local establishments / easter eggs
  // ----------------------------------------------------------

  {
    name: 'Arepas El Saladillo',
    cuisine: ['Arepas', 'Comida Zuliana'],
    photos: [
      'photo-1601050690597-df0568f70950',
      'photo-1482049016688-2d3e1b311543',
      'photo-1504674900247-0877df9cc836',
      'photo-1498837167922-ddd27525d352',
    ],
    dishes: [
      'Reina Pepiada',
      'Arepa Pelúa',
      'Arepa Catira',
      'Arepa Dominó',
      'Arepa de Pabellón',
      'Arepa de Perico',
    ],
    rating: 4.9,
    reviews: 932,
    eta: [15, 25],
    fee: 0,
    promo: 'Orgullo maracucho · Desde el Zulia',
    local: true,
  },
  {
    name: 'Patacón del Lago',
    cuisine: ['Patacones', 'Comida Zuliana'],
    photos: [
      'photo-1565299624946-b28f40a0ae38',
      'photo-1559847844-5315695dadae',
      'photo-1504674900247-0877df9cc836',
      'photo-1547592180-85f173990554',
    ],
    dishes: [
      'Patacón Maracucho',
      'Patacón de Carne',
      'Patacón de Pollo',
      'Patacón Mixto',
      'Patacón Playero',
      'Patacón Especial 305',
    ],
    rating: 4.9,
    reviews: 1085,
    eta: [20, 30],
    fee: 1,
    promo: 'Del Lago de Maracaibo para Leonida',
    local: true,
  },
]

// ============================================================
// MENU CONFIGURATION
// ============================================================

const sidePool = [
  'Papas fritas',
  'Aros de cebolla',
  'Tequeños',
  'Yuca frita',
  'Deditos de queso',
  'Ensalada fresca',
]

const drinkPool = [
  'Cola fría',
  'Limonada natural',
  'Limonada de coco',
  'Té frío',
  'Jugo de parchita',
  'Malta fría',
  'Agua mineral',
  'Smoothie tropical',
]

const dessertPool = [
  'Brownie de chocolate',
  'Cheesecake',
  'Cookie sundae',
  'Tres leches',
  'Helado de vainilla',
  'Tarta de limón',
]

const modSets: Record<string, ModifierGroup[]> = {
  size: [
    {
      id: 'size',
      title: 'Tamaño',
      required: true,
      max: 1,
      options: [
        { id: 's', name: 'Pequeño', extra: 0 },
        { id: 'm', name: 'Mediano', extra: 1.5 },
        { id: 'l', name: 'Grande', extra: 3 },
      ],
    },
  ],
  extras: [
    {
      id: 'extras',
      title: 'Extras',
      required: false,
      max: 3,
      options: [
        { id: 'cheese', name: 'Queso extra', extra: 1 },
        { id: 'bacon', name: 'Tocineta', extra: 1.2 },
        { id: 'sauce', name: 'Salsa especial', extra: 0.5 },
      ],
    },
  ],
  salsa: [
    {
      id: 'salsa',
      title: 'Salsas',
      required: false,
      max: 2,
      options: [
        { id: 'ajo', name: 'Ajo', extra: 0 },
        { id: 'picante', name: 'Picante', extra: 0 },
        { id: 'bbq', name: 'BBQ', extra: 0.3 },
      ],
    },
  ],
}

// ============================================================
// HELPERS
// ============================================================

function logoData(label: string, c1: string, c2: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${c1}"/>
          <stop offset="1" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect rx="28" width="120" height="120" fill="url(#g)"/>
      <text x="50%" y="54%" dominant-baseline="middle"
        text-anchor="middle" font-family="Arial"
        font-size="22" font-weight="bold" fill="white">${label}</text>
    </svg>
  `

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function item(
  id: string,
  name: string,
  desc: string,
  price: number,
  img: string,
  popular = false,
  modifiers: ModifierGroup[] = [],
): MenuItem {
  return {
    id,
    name,
    description: desc,
    price,
    image: img,
    popular,
    modifiers,
  }
}

function makeMenu(
  rid: string,
  seed: RestaurantSeed,
  photos: string[],
): MenuSection[] {
  const sections = [
    'Populares',
    'Combos',
    'Especiales',
    'Bebidas',
    'Acompañantes',
    'Postres',
  ]

  const sectionCount = 4 + (parseInt(rid.replace(/\D/g, ''), 10) % 3)

  return sections.slice(0, sectionCount).map((title, si) => {
    const pool =
      title === 'Bebidas'
        ? drinkPool
        : title === 'Acompañantes'
          ? sidePool
          : title === 'Postres'
            ? dessertPool
            : seed.dishes

    return {
      id: `${rid}-s${si}`,
      title,
      items: Array.from({ length: 8 + si }, (_, ii) => {
        const base = pool[(si * 2 + ii) % pool.length] ?? pool[0]!

        const name =
          title === 'Combos'
            ? `${base} Combo`
            : title === 'Especiales'
              ? `${base} Especial`
              : base

        const modifiers = [
          ...(si % 2 === 0 ? (modSets.extras ?? []) : []),
          ...(title === 'Bebidas' ? [] : (modSets.salsa ?? [])),
        ].slice(0, 2)

        const description =
          seed.local
            ? 'Preparado al momento con auténtico sabor zuliano. Un pequeño homenaje a Maracaibo.'
            : 'Freshly prepared in Leonida. A Vice City favorite, made for your next stop.'

        return item(
          `${rid}-i${si}-${ii}`,
          name,
          description,
          +(5.5 + ii * 0.85 + si * 1.2).toFixed(2),
          photos[(si + ii) % photos.length] ?? photos[0]!,
          ii === 0,
          modifiers,
        )
      }),
    }
  })
}

// ============================================================
// RESTAURANTS
// ============================================================

export const RESTAURANTS: Restaurant[] = restaurantSeeds.map((seed, i) => {
  const colors = [
    ['#FF6B78', '#FF3D91'],
    ['#FFB347', '#F05D23'],
    ['#F44336', '#7B1717'],
    ['#F8A51B', '#C74620'],
    ['#FF4D36', '#7B172C'],
    ['#F9C74F', '#F3722C'],
    ['#FF3D91', '#7B2FFF'],
    ['#00B4D8', '#005F73'],
    ['#7B2FFF', '#2B0A4A'],
    ['#E76F51', '#9C3D2E'],
    ['#FF8A3D', '#FF3D91'],
    ['#28D8D0', '#087F8C'],
  ]

  const [c1, c2] = colors[i % colors.length]!
  const photos = seed.photos.map((id) => stock(id))
  const cover = photos[0]!
  const logo = logoData(
    seed.name
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 2)
      .toUpperCase(),
    c1!,
    c2!,
  )

  return {
    id: `r${i + 1}`,
    name: seed.name,
    cuisine: seed.cuisine,
    rating: seed.rating,
    reviewsCount: seed.reviews,
    etaMin: seed.eta[0],
    etaMax: seed.eta[1],
    deliveryFee: seed.fee,
    cover,
    logo,

    // Demo coordinates around the configured Maracaibo map center.
    // These are illustrative positions, not real restaurant addresses.
    lat: CITY.center.lat + (i - 5.5) * 0.006,
    lng: CITY.center.lng + ((i % 5) - 2) * 0.008,

    isOpen: i % 7 !== 0,
    promo: seed.promo,
    hours: '10:00 - 22:30',
  }
})

// ============================================================
// MENUS
// ============================================================

export const MENUS: Record<string, MenuSection[]> = Object.fromEntries(
  RESTAURANTS.map((restaurant, i) => {
    const seed = restaurantSeeds[i]!
    const photos = seed.photos.map((id) => stock(id))

    return [
      restaurant.id,
      makeMenu(restaurant.id, seed, photos),
    ]
  }),
)
