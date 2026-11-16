import { useRegisterSW } from 'virtual:pwa-register/react'
import { ToastViewport, type ToastItem } from '../shared/ui'

export function ReloadPrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  const toasts: ToastItem[] = needRefresh
    ? [{ id: 'pwa-update', message: 'Nueva versión disponible → Actualizar', tone: 'info' }]
    : []

  return <ToastViewport toasts={toasts} onDismiss={() => void updateServiceWorker(true)} />
}
