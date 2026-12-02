# DECISIONS

- **Fuentes**: se autoalojan con `@fontsource/audiowide` y `@fontsource/outfit` (empaquetadas por Vite) para cumplir "autoalojar fuentes" sin descargar binarios manuales.
- **Stack de scaffold**: alineado a React 18, Vite 6, TypeScript estricto, ESLint + Prettier y Vitest según AGENTS.md.
- **Iconos PWA**: placeholders de marca para instalación; refinamiento avanzado de assets/iOS pendiente (Phase 5).
- **Styleguide**: `/styleguide` como ruta temporal de validación visual y demo de transición entre apps.
- **Interactividad de logo**: modo `interactive` con tooltips en zonas clave (pin/plato, carretera, sol).
- **Ciudad por defecto**: Maracaibo configurada en `src/shared/lib/constants.ts` (coordenadas y zoom) para mocks de ViceGO/ViceRides.
- **Datos asíncronos**: TanStack Query (`QueryClientProvider` en `main.tsx`) para fetch/cache/refetch de restaurantes, menús, pedidos, lugares y viajes.
- **Estado persistente (Phase 3/4)**: carrito/cupones/propina en `vice-cart`; viajes/historial/lugares guardados en `vice-rides`; preferencias y rutas por app en `vice-app`.
- **MSW**: handlers mockeados con latencia simulada y progresión temporal de estados (pedido/viaje) para flujos end-to-end sin backend real.
- **Auditoría de dependencias**: `npm audit --omit=dev` reporta issues solucionables solo con upgrades mayores (`react-router-dom`/`react-router` 7.x, `zod` 4.x); se documenta y no se fuerza cambio breaking sin confirmación.
- **Phase 4/5 parciales**: se priorizó integración funcional core, pruebas de dominio y build/lint/test verdes; quedan pendientes optimizaciones profundas, auditorías Lighthouse/a11y exhaustivas y algunas simulaciones/UI avanzadas.
- **Capa de datos simulada (Base de Datos II)**: actualmente no existe base de datos SQL/backend real. Siguen siendo simulados:
  - Autenticación y OTP (`123456`) vía MSW (`src/shared/mocks/handlers/auth.ts`) y sesión en `localStorage` (`vice-session`).
  - Catálogo de restaurantes, menús, cupones (`VICE10`, `GOFREE`), creación/progreso de pedidos y repartidores vía MSW (`src/shared/mocks/handlers/vicego.ts`) + `localStorage` (`vice-cart`).
  - Lugares, cotización, creación/progreso/cancelación de viajes e historial vía MSW (`src/shared/mocks/handlers/rides.ts`) + `localStorage` (`vice-rides`).
  - Direcciones guardadas (`vice-rides.savedPlaces`) y métodos de pago locales (`vice-payments` en `localStorage`), además de calificaciones post-pedido/viaje y preferencias (`vice-app`).
  - Los tipos en `src/features/vicego/types.ts` y `src/features/viceRides/types.ts` y los endpoints `/api/*` se mantuvieron intactos para facilitar el reemplazo futuro por la API y esquema de Base de Datos II.
- **Tema ViceRides**: las rutas de producto `/rides` fuerzan el scope `[data-app='rides'][data-rides-dark]` (midnight) independientemente del tema global, fiel a las pantallas Stitch. Las pantallas de cuenta compartida (`/profile`, `/activity`, `/notifications`) permanecen claras y mantienen el shell del último producto. En ViceRides el mapa OSM aplica inversión solo a `.leaflet-tile-pane` para conservar marcadores y ruta en colores de marca.
