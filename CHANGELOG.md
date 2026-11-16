# Changelog

## [Unreleased]

### Added
- **Phase 3 (ViceGO)**: flujo funcional de comida en `GoShell` con home, búsqueda con filtros/debounce, detalle de restaurante/menú con modificadores, carrito persistente con propina/cupones/totales y cambio de restaurante, checkout con dirección/pago/instrucciones y confirmación, seguimiento de pedido con estados en tiempo real y mapa Leaflet (ruta/repartidor), e historial/reordenar.
- Datos mock: 12 restaurantes con menús/modificadores y assets SVG/gradiente, ciudad por defecto Maracaibo (`constants.ts`).
- MSW: handlers de restaurantes/búsqueda/menú/cupones (`VICE10`, `GOFREE`), creación/consulta de pedidos e historial con progresión automática de estado, latencia simulada y soporte de error forzado.
- Estado: `useCartStore` (persist `vice-cart`), utilidades de cupones/formatos/totales.
- Tests ViceGO: operaciones de carrito (agregar/merge por key/modificadores/cantidad, cambio de restaurante), totales, cupones y validación Zod de dirección.

### Added (Phase 4 base)
- **Phase 4 (ViceRides)**: base funcional en `RidesShell` con cotización de viaje, solicitud, seguimiento por polling, cancelación, mapa Leaflet con ruta/origen/destino/conductor y pantalla de actividad/historial.
- Lógica de dominio: tipos, `fare.ts` (distancia/duración/tarifas/ETA por tipo), `tripMachine.ts` (transiciones/terminales), `useRidesStore` (persist `vice-rides`, viaje activo/historial/lugares guardados).
- MSW: handlers de lugares, cotización, creación/progreso/cancelación/consulta e historial de viajes.
- Tests ViceRides: cálculo de tarifa/distancia y transiciones de la máquina de estados.

### Changed
- Router: rutas `/go/*` y `/rides/*` conectadas a páginas reales (reemplazo de placeholders).
- GoShell: badge de cantidad en carrito (sidebar y navegación móvil).
- Bootstrap: `QueryClientProvider` y estilos de Leaflet en `main.tsx`.

### Notes / Known gaps
- Phase 4 parcial: geolocalización/autocompletado y simulaciones avanzadas (chat/llamada/SOS detallado, recibo completo, repetición avanzada, live pill sincronizada al 100%) requieren mayor integración.
- Phase 5 parcial: tokens de movimiento unificados parcialmente (`motion.ts` existente), auditoría a11y/performance completa, optimización adicional de bundle, assets PWA/iOS avanzados y Lighthouse no ejecutados en este entorno sin tooling dedicado.
- `npm audit --omit=dev`: vulnerabilidades pendientes que requieren upgrades mayores (`react-router-dom` 7.x, `zod` 4.x); no aplicados sin confirmación.
