import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * El traductor del gateway (ViceRides) recibe `POST /execute` y elige el
 * servicio por la cabecera `X-Gateway-Service`. La cabecera se fija de forma
 * estática por regla: leerla desde `req.url` en `proxyReq` no funciona porque
 * Vite ya reescribió la ruta a `/execute`.
 */
const gatewayProxy = (service: 'auth' | 'viajes' | 'delivery'): ProxyOptions => ({
  target: 'http://127.0.0.1:3000',
  changeOrigin: true,
  rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
  headers: { 'X-Gateway-Service': service },
})

/** Auth HTTP (login, registro, refresh, logout) vive en su propio servicio. */
const authServiceProxy = (): ProxyOptions => ({
  target: 'http://127.0.0.1:3001',
  changeOrigin: true,
  rewrite: (path) => path.replace(/^\/api\/auth\/?/, '/'),
})

/**
 * Backend ViceRides: el traductor HTTP→gRPC del gateway escucha en el puerto
 * interno (127.0.0.1:3000). En dev el proxy de Vite reemplaza al borde nginx.
 * `/api/auth/execute` va al gateway; el resto de `/api/auth/*` al auth-service.
 */
const backendProxy = (): Record<string, ProxyOptions> => ({
  '^/api/auth/execute$': gatewayProxy('auth'),
  '^/api/viajes/execute$': gatewayProxy('viajes'),
  '^/api/delivery/execute$': gatewayProxy('delivery'),
  '^/api/auth/(?!execute)': authServiceProxy(),
})

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'icons/favicon.ico',
        'icons/favicon-16x16.png',
        'icons/favicon-32x32.png',
        'icons/apple-touch-icon.png',
        'icons/android-chrome-192x192.png',
        'icons/android-chrome-512x512.png',
      ],
      manifest: {
        name: 'VICE — Comida y viajes',
        short_name: 'VICE',
        description: 'Pide comida y viajes desde una sola cuenta.',
        display: 'standalone',
        theme_color: '#111323',
        background_color: '#111323',
        orientation: 'portrait-primary',
        start_url: '/',
        icons: [
          { src: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
          { src: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
          { src: '/icons/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'Pedir comida',
            short_name: 'ViceGO',
            url: '/go',
            icons: [{ src: '/icons/android-chrome-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'Pedir viaje',
            short_name: 'ViceRides',
            url: '/rides',
            icons: [{ src: '/icons/android-chrome-192x192.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Banners de marca >2 MiB: se sirven desde el cache de imágenes en
        // runtime (StaleWhileRevalidate), no desde el precache del shell.
        globIgnores: ['**/*banner*.png'],
        navigateFallback: '/offline',
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'images' },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api'),
            handler: 'NetworkFirst',
            options: { cacheName: 'api', networkTimeoutSeconds: 5 },
          },
        ],
      },
    }),
  ],
  server: {
    proxy: backendProxy(),
  },
  preview: {
    proxy: backendProxy(),
  },
})
