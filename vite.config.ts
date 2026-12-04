import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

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
    proxy: {
      // Backend ViceRides: el traductor HTTP→gRPC del gateway escucha en el
      // puerto interno del backend (127.0.0.1:3000). Nginx/Docker era el punto
      // de entrada en producción; en dev el proxy de Vite reemplaza ese borde.
      '^/api/auth/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      '^/api/viajes/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      '^/api/delivery/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      // Backend: servicios de autenticación (el borde nginx hacía el prefijo /api/auth/).
      // Excluye /execute: esas rutas las maneja el traductor HTTP→gRPC del gateway.
      '^/api/auth/(?!execute)': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/auth\/?/, '/'),
      },
    },
  },
  preview: {
    proxy: {
      '^/api/auth/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      '^/api/viajes/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      '^/api/delivery/execute$': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/[^/]+\/execute$/, '/execute'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const service = /^\/api\/(auth|viajes|delivery)\/execute$/.exec(
              (req.url ?? '').split('?')[0],
            )?.[1]
            if (service) proxyReq.setHeader('X-Gateway-Service', service)
          })
        },
      },
      '^/api/auth/(?!execute)': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/auth\/?/, '/'),
      },
    },
  },
})
