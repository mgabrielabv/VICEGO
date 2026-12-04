import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applyAppMeta } from '../../shared/lib/motion'
import { useAppStore, type Product } from '../../shared/stores/appStore'

export function useTrackRoute(app: Product) {
  const location = useLocation()
  const setLastRoute = useAppStore((s) => s.setLastRoute)
  useEffect(() => {
    applyAppMeta(app)

    const appPath = app === 'go' ? '/go' : '/rides'
    if (location.pathname !== appPath && !location.pathname.startsWith(`${appPath}/`)) return

    setLastRoute(app, location.pathname + location.search)
  }, [app, location.pathname, location.search, setLastRoute])
}
