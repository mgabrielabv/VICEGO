import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import 'leaflet/dist/leaflet.css'
import './styles/globals.css'
import './shared/lib/i18n'
import App from './app/App'
import { useAppStore } from './shared/stores/appStore'

const queryClient = new QueryClient()

function applyTheme(theme: 'dark' | 'light') {
  document.documentElement.dataset.theme = theme
}

applyTheme(useAppStore.getState().theme)
useAppStore.subscribe((s) => applyTheme(s.theme))

async function enableMocking() {
  const { worker } = await import('./shared/mocks/browser')
  return worker.start({ onUnhandledRequest: 'bypass', serviceWorker: { url: '/mockServiceWorker.js' } })
}

enableMocking().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  )
})

