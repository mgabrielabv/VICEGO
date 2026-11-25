# ViceGO + ViceRides — Contexto permanente

## Resumen del proyecto
Una sola PWA (React + TypeScript + Vite), instalable, responsive (móvil y escritorio), que contiene dos productos bajo una misma cuenta:
- **ViceGO**: delivery de comida (tipo Uber Eats).
- **ViceRides**: viajes en vehículo (tipo Uber).

Estética inspirada en Vice City / Miami retro-futurista (neón, atardecer tropical, synthwave, palmeras) con identidad 100% original. NO usar logos, nombres de personajes, ilustraciones ni assets de GTA VI ni de Rockstar/Take-Two. Todo el copy en español por defecto (inglés opcional vía i18n).

## Stack (no cambiar sin avisar)
- React 18, TypeScript en modo `strict`, Vite
- `vite-plugin-pwa` (Workbox, `registerType: 'prompt'`)
- React Router v6 (rutas con `lazy`)
- Zustand (estado global: sesión, carrito, tema, viaje activo)
- TanStack Query (datos asíncronos)
- Tailwind CSS + variables CSS (tokens de diseño)
- Framer Motion (animaciones de UI), `lottie-react` (animaciones de ilustración)
- Leaflet + react-leaflet con tiles de OpenStreetMap (sin API key)
- React Hook Form + Zod
- `lucide-react` (iconos), `react-i18next` (ES/EN)
- MSW (Mock Service Worker) para simular backend
- Vitest + Testing Library, ESLint + Prettier

## Estructura de carpetas
```
src/
  app/                 # router, providers, layouts, App.tsx
  assets/              # fuentes, svgs, lottie json, texturas
  features/
    auth/              # login, OTP, perfil
    onboarding/        # tour y coach marks
    vicego/            # restaurantes, menú, carrito, checkout, tracking
    viceRides/         # mapa, tipos de viaje, flujo de viaje, historial
    profile/           # direcciones, pagos, ajustes
  shared/
    ui/                # Button, Card, Sheet, Tabs, Chip, Skeleton, Toast, Modal...
    brand/             # logos SVG animados, loaders, splash
    hooks/             # useMediaQuery, useReducedMotion, useGeolocation...
    lib/               # utils, formatters, constants, i18n
    mocks/             # handlers MSW y datos JSON
  styles/              # tokens.css, globals.css
```
Reglas: cada feature exporta solo lo necesario desde su `index.ts`. Componentes pequeños, tipados, sin `any`.

## Sistema de diseño (tokens)
Definir en `src/styles/tokens.css` como variables CSS y mapear en `tailwind.config.ts`.

| Token | Valor | Uso |
|---|---|---|
| `--vice-pink` | `#FF2E93` | Color primario, CTA, glow |
| `--vice-cyan` | `#00E5FF` | Secundario, links, ViceRides |
| `--vice-orange` | `#FF8A3D` | Atardecer, ViceGO, promos |
| `--vice-yellow` | `#FFD23F` | Sol, ratings, highlights |
| `--vice-violet` | `#2B0A4A` | Superficies elevadas |
| `--vice-bg` | `#0B0614` | Fondo base (modo oscuro) |
| `--vice-text` | `#F5F0FF` | Texto principal |
| `--vice-muted` | `#A89CC4` | Texto secundario |
| `--vice-success` | `#2BFFB0` | Éxito |
| `--vice-danger` | `#FF4D6D` | Error / SOS |

- Degradado atardecer: `linear-gradient(180deg, #2B0A4A 0%, #FF2E93 55%, #FF8A3D 80%, #FFD23F 100%)`
- Glow neón: `box-shadow: 0 0 12px var(--glow), 0 0 32px color-mix(in srgb, var(--glow) 50%, transparent)`
- Radios: 12px (inputs), 20px (cards), 28px (sheets), 999px (chips/botones)
- Espaciado base de 4px. Tipografías: **Bungee** o **Audiowide** (display, títulos y logos) y **Outfit** o **Inter** (texto). Autoalojar fuentes en `assets/fonts`.
- Glassmorphism: `background: rgba(255,255,255,0.06); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.12)`.
- Modo oscuro por defecto; modo claro "día en la playa" (fondo arena `#FFF6E9`, mismo acento rosa/cian) alternable desde ajustes y respetando `prefers-color-scheme` al primer uso.
- Textura de grano sutil (SVG noise al 4% de opacidad) en fondos principales.

## Identidad de marca y logos (SVG original, inline y animables)
**ViceGO**
- Wordmark "ViceGO" en tipografía display con contorno neón rosa/naranja.
- La "O" final es a la vez un plato visto desde arriba y un pin de ubicación (gota con círculo interior).
- Detalles: silueta de palmera detrás de la "G", sol semicircular con 4 líneas horizontales (efecto retro).

**ViceRides**
- Wordmark "ViceRides" en cursiva con efecto velocidad (líneas de fuga a la izquierda).
- La "R" inicial integra una carretera en perspectiva que converge en un sol al horizonte; colores cian y rosa.

**Componente `<BrandLogo variant="go|rides" animated size />`** en `shared/brand/`:
- Animación de entrada: `stroke-dasharray`/`stroke-dashoffset` para dibujar el trazo (1.2s), luego relleno con fade y encendido de neón (parpadeo 2 veces), y el sol sube desde detrás (0.8s).
- Modo didáctico (`interactive`): al tocar partes del logo aparecen tooltips: pin/plato → "Elige tu dirección y pide tu comida"; carretera → "Pide tu viaje en segundos"; sol → "Todo el día, toda la noche".
- Respeta `prefers-reduced-motion` (muestra el logo estático).

**Loaders de marca** (`shared/brand/Loader`): variante comida = moto de reparto recorriendo una línea de carretera con estela neón; variante viaje = auto en perspectiva hacia el sol. Ambos en SVG + Framer Motion, en bucle, con `role="status"` y texto accesible oculto.

## Animaciones y microinteracciones (catálogo)
- Splash (2.4s máx): fondo degradado, sol sube, logo se dibuja, glow pulsa, transición al home.
- Transición entre páginas: "wipe" diagonal con degradado atardecer (AnimatePresence, 350ms).
- Botones primarios: pulso neón suave en reposo, escala 0.96 al presionar.
- Cards: elevación y leve inclinación 3D (`rotateX/Y` ≤ 4°) en hover (solo escritorio, puntero fino).
- Switch ViceGO ⇄ ViceRides: pill con indicador deslizante (layoutId), cambia el color de acento global (naranja ↔ cian) con transición de 300ms.
- Confirmación de pedido/viaje: confeti neón + check dibujándose.
- Radar "buscando conductor": círculos concéntricos que se expanden con pulso cian.
- Skeletons con shimmer en tonos violeta.
- Todas las animaciones deben desactivarse o simplificarse con `prefers-reduced-motion`.

## Rutas
```
/                      Splash → Home (según último producto usado)
/onboarding            Tour de 4 pasos
/auth                  Login / registro
/auth/otp              Verificación de código
/go                    Home ViceGO
/go/search             Búsqueda y filtros
/go/restaurant/:id     Detalle de restaurante y menú
/go/cart               Carrito
/go/checkout           Checkout
/go/order/:id          Seguimiento del pedido
/go/orders             Historial de pedidos
/rides                 Home ViceRides (mapa)
/rides/trip/:id        Viaje en curso
/rides/history         Historial de viajes
/profile               Perfil
/profile/addresses     Direcciones guardadas
/profile/payments      Métodos de pago
/profile/settings      Ajustes (tema, idioma, tutorial, accesibilidad)
/offline               Pantalla offline
*                      404 con ilustración de marca
```
Rutas protegidas (todo salvo `/auth*` y `/onboarding`) redirigen a `/auth` si no hay sesión.

## Modelos de datos (TypeScript)
```ts
type Id = string;

interface User { id: Id; name: string; email?: string; phone?: string; avatarUrl?: string; }

interface Address { id: Id; label: 'Casa' | 'Trabajo' | 'Otro'; line1: string; lat: number; lng: number; notes?: string; }

interface Restaurant {
  id: Id; name: string; cuisine: string[]; rating: number; reviewsCount: number;
  etaMin: number; etaMax: number; deliveryFee: number; coverUrl: string; logoUrl: string;
  lat: number; lng: number; isOpen: boolean; promo?: string;
}

interface MenuSection { id: Id; title: string; items: MenuItem[]; }

interface MenuItem {
  id: Id; name: string; description: string; price: number; imageUrl: string;
  modifiers?: ModifierGroup[]; popular?: boolean;
}

interface ModifierGroup { id: Id; title: string; required: boolean; max: number; options: { id: Id; name: string; extra: number }[]; }

interface CartLine { itemId: Id; restaurantId: Id; qty: number; selectedOptionIds: Id[]; note?: string; unitPrice: number; }

type OrderStatus = 'placed' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled';
interface Order { id: Id; restaurantId: Id; lines: CartLine[]; subtotal: number; fee: number; tip: number; total: number; status: OrderStatus; courier?: Courier; createdAt: string; }

interface Courier { id: Id; name: string; vehicle: string; rating: number; lat: number; lng: number; }

type RideType = 'basic' | 'comfort' | 'xl' | 'moto';
interface RideQuote { type: RideType; price: number; etaMin: number; seats: number; }

type TripStatus = 'searching' | 'driver_assigned' | 'arriving' | 'in_trip' | 'completed' | 'cancelled';
interface Driver { id: Id; name: string; rating: number; plate: string; vehicle: string; color: string; photoUrl: string; lat: number; lng: number; }
interface Trip { id: Id; origin: Address; destination: Address; type: RideType; price: number; distanceKm: number; durationMin: number; status: TripStatus; driver?: Driver; routeCoords: [number, number][]; }
```

## Datos simulados
- 12 restaurantes con 4–6 secciones de menú cada uno, 8–12 platos por restaurante, con modificadores (tamaño, extras, salsas).
- 10 conductores y 6 repartidores con posiciones dentro de una misma ciudad ficticia/real (usar coordenadas de una ciudad costera, p. ej. Miami o Maracaibo, configurable en `constants.ts`).
- Handlers MSW para: auth (login/OTP; el código válido siempre es `123456`), restaurantes, menú, crear pedido, estado del pedido (avanza cada 8–10s), cotizar viaje, solicitar viaje, estado del viaje (avanza por temporizador), historial.
- Persistir sesión, carrito y preferencias en `localStorage` (Zustand `persist`).

## Requisitos PWA
- Manifest: `name: "ViceGO & ViceRides"`, `short_name: "Vice"`, `display: standalone`, `theme_color: #0B0614`, `background_color: #0B0614`, `orientation: portrait-primary` (permitir landscape en escritorio), iconos 192/512 y maskable 512, `shortcuts`: "Pedir comida" (`/go`) y "Pedir viaje" (`/rides`).
- Service worker: precache del shell y assets, `StaleWhileRevalidate` para imágenes, `NetworkFirst` para la API, fallback a `/offline`.
- Aviso de actualización: toast "Nueva versión disponible → Actualizar".
- Banner/botón de instalación personalizado (`beforeinstallprompt`) en ajustes y en el home tras la segunda visita.
- Probar con `npm run build && npm run preview`.

## Responsive
- Móvil (<768px): bottom tab bar (Inicio, Buscar, Pedidos/Viajes, Perfil), bottom sheets.
- Tablet/escritorio (≥768px): sidebar lateral colapsable; ViceGO en 2–3 columnas (filtros | lista | detalle/carrito); ViceRides con panel izquierdo (formulario/estado) y mapa a la derecha.
- Breakpoints Tailwind por defecto; usar `useMediaQuery` solo cuando el layout lo requiera.

## Accesibilidad y calidad
- Contraste AA, foco visible con anillo neón, navegación completa por teclado, roles ARIA en sheets/modales/tabs, `aria-live` para estados de pedido/viaje.
- Imágenes con `alt`, lazy loading, tamaños explícitos para evitar layout shift.
- Code-splitting por ruta; objetivo Lighthouse: PWA 100, Performance ≥ 90, Accesibilidad ≥ 95.
- Pruebas mínimas: store del carrito, cálculo de tarifas, formularios con Zod, render de componentes clave.
- Commits pequeños con mensajes convencionales (`feat:`, `fix:`, `chore:`).

## Reglas de trabajo para el agente
1. Antes de escribir código en cada fase, resume en 5–8 líneas qué vas a hacer.
2. No agregues dependencias fuera del stack sin pedir confirmación.
3. Al terminar cada fase, ejecuta build, lint y tests, y corrige los errores antes de reportar.
4. Reporta al final: archivos creados, decisiones tomadas y qué falta.
5. Si algo es ambiguo, elige la opción más simple y anótala en `DECISIONS.md`.
