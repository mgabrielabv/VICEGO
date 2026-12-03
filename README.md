# ViceGO + ViceRides (PWA)

PWA única (React 18 + TypeScript + Vite) con dos experiencias bajo una misma cuenta:

- **ViceGO** (`/go/*`, acento naranja/rosa): delivery de comida.
- **ViceRides** (`/rides/*`, acento cian/violeta): viajes.
- **Cuenta compartida** (`/profile*`) visible desde el shell de la app de origen.

Estética inspirada en Miami retro-futurista (neón, atardecer/synthwave) con identidad original. UI en español por defecto e i18n ES/EN.

## Stack

- React 18, TypeScript `strict`, Vite
- React Router v6 (rutas lazy) + `AnimatePresence`
- Zustand (`persist`) para sesión/app/carrito/viajes
- TanStack Query para datos asíncronos
- Tailwind CSS + tokens CSS (`src/styles/tokens.css`)
- Framer Motion, `lottie-react`, `lucide-react`
- Leaflet + react-leaflet (OpenStreetMap, sin API key)
- React Hook Form + Zod
- `react-i18next`
- MSW (Mock Service Worker)
- Vitest + Testing Library, ESLint + Prettier
- `vite-plugin-pwa` (Workbox)

## Requisitos previos

- Node.js 18+ y npm

## Instalación y scripts

```bash
npm install
npm run dev       # desarrollo
npm run build     # typecheck + build de producción
npm run preview   # sirve dist (recomendado para probar PWA/SW)
npm run lint      # ESLint
npm run test      # Vitest (run)
npm run format    # Prettier
```

## Conectar con el backend local

El frontend usa el backend real por defecto (`VITE_USE_MOCKS=false`) y envía
`/api/*` al backend a través del proxy de Vite. Copia `.env.example` a `.env`;
deja `VITE_API_URL` vacío para usar el proxy local. Para datos simulados,
activa `VITE_USE_MOCKS=true`.

El proxy de desarrollo (`vite.config.ts`) enruta directamente:
- `/api/auth/execute`, `/api/viajes/execute` y `/api/delivery/execute` → el
  traductor HTTP→gRPC del gateway (`http://127.0.0.1:3000`, escucha en loopback).
- `/api/auth/{login,register,refresh,logout}` → `auth-service`
  (`http://127.0.0.1:3001`).

Esto reemplaza al borde de Nginx/Docker (`docker compose up -d gateway`) en
desarrollo local; el proxy de Vite es el punto de entrada `/api` del frontend.

Configura las variables de los servicios backend desde sus `.env.example` y
rellena las credenciales de desarrollo. Los proyectos backend son independientes;
instala sus dependencias y las del orquestador desde `ViceRides-Backend/`:

```bash
pnpm install
pnpm --dir cache-service install
pnpm --dir auth-service install
pnpm --dir api-viajes install
pnpm --dir api-delivery install
pnpm --dir gateway install
pnpm dev
```

En otra terminal, desde `base de datos/`, ejecuta `npm run dev`. El frontend
depende de que el traductor del gateway responda en
`http://127.0.0.1:3000/healthz` y de que los servicios estén configurados con
sus bases de datos de desarrollo.

## Estructura principal

```
src/
  app/                 # router, shells, transición entre apps, páginas
    shells/            # GoShell, RidesShell, SharedShell/rutas compartidas
    switch/            # AppSwitchTransition/context
    pages/vicego/      # Home, búsqueda, restaurante, carrito, checkout, pedido, historial
    pages/vicerides/   # Home/cotización, viaje, historial
  features/
    auth/              # login/OTP
    onboarding/        # tour
    vicego/            # tipos, data mock, cupones, cartStore
    viceRides/         # tipos, fare, tripMachine, store
    profile/           # perfil/ajustes
  shared/
    brand/ ui/ hooks/ lib/ mocks/ stores/
  styles/              # tokens.css, globals.css
```

## Rutas relevantes

- `/` redirige según onboarding/sesión/último producto y `lastRoute`
- `/auth`, `/auth/otp`, `/onboarding`
- `/go`, `/go/search`, `/go/restaurant/:id`, `/go/cart`, `/go/checkout`, `/go/order/:id`, `/go/orders`
- `/rides`, `/rides/trip/:id`, `/rides/history`
- `/profile`, `/profile/addresses`, `/profile/payments`, `/profile/settings`
- `/styleguide`, `/offline`, `*`

## Funcionalidad implementada

### Dual-app / compartido
- Shells separados con `data-app`, acentos/fondos, meta (title/theme-color), navegación y tracking de última ruta por app.
- Transición ViceGO ⇄ ViceRides (Framer Motion, fallback reduced-motion, aria-live/focus/lock).
- Persistencia: sesión (`vice-session`), preferencias/rutas (`vice-app`), carrito (`vice-cart`), viajes (`vice-rides`).

### ViceGO (Phase 3)
- Ciudad por defecto: **Maracaibo** (`src/shared/lib/constants.ts`).
- 12 restaurantes mock con menús, secciones y modificadores; assets SVG/gradiente.
- Home con secciones/categorías, búsqueda con filtros/debounce y recientes.
- Detalle de restaurante, selección de modificadores/notas, carrito (editar cantidades, propina, cupones `VICE10`/`GOFREE`, validación de cambio de restaurante) y checkout (dirección Zod, pago, instrucciones).
- Confirmación y seguimiento de pedido (estados, ETA, mapa Leaflet con ruta y repartidor) e historial con reordenar.
- MSW: `/api/restaurants`, `/api/restaurants/:id`, `/api/restaurants/:id/menu`, `/api/coupons/validate`, `/api/orders` (crear/listar/detalle) con progresión temporal y latencia.

### ViceRides (Phase 4, base funcional)
- Cotización por tipo (basic/comfort/xl/moto), solicitud de viaje, seguimiento por polling, cancelación e historial.
- Mapa Leaflet con origen/destino/ruta y posición de conductor (cuando aplica).
- Lógica: `fare.ts` (distancia Haversine, duración, tarifas) y `tripMachine.ts` (transiciones).
- MSW: `/api/places`, `/api/rides/quote`, `/api/rides`, `/api/rides/:id`, `/api/rides/:id/cancel`, `/api/rides/history` con progresión de estados.

## Autenticación mock

- OTP válido: `123456` (MSW).
- Rutas protegidas redirigen a `/auth` sin sesión.

## Pruebas y calidad

```bash
npm run lint
npm run test
npm run build
```

Tests incluidos: auth/guards/stores/UI, transición/shells dual-app, y dominio ViceGO/ViceRides (carrito/totales/cupones/dirección Zod, tarifa/máquina de estados).

## PWA

- Manifest e iconos configurados (`vite.config.ts`).
- Service worker generado por Workbox en build; registro con aviso de actualización (`ReloadPrompt`).
- Probar instalación/offline con `npm run build && npm run preview`.

## Auditoría y limitaciones conocidas

- `npm audit --omit=dev` reporta vulnerabilidades que requieren upgrades mayores (`react-router-dom`/`react-router` a 7.x, `zod` a 4.x). **No aplicados** sin confirmación explícita.
- Phase 4 parcial respecto a la especificación completa: autocompletado/geolocalización y simulaciones avanzadas (chat/llamada/recibo detallado, repetición, sincronización completa de live activity) pueden requerir más integración.
- Phase 5 parcial: quedan pendientes optimización adicional de bundle/rendimiento, auditoría a11y/perf exhaustiva, assets PWA/iOS avanzados y ejecución/reportes Lighthouse en entorno con Chrome/Lighthouse.
- Detalles y decisiones: `DECISIONS.md`, `CHANGELOG.md`.
