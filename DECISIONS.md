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
