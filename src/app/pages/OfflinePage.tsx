import { WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ProductMark } from '../shells/ProductMark'
import { Button, Card } from '../../shared/ui'

export default function OfflinePage() {
  const { t } = useTranslation()
  return (
    <div data-app="rides" className="relative min-h-screen flex items-center justify-center bg-app-bg p-6 text-app-text overflow-hidden">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-app-accent/12 blur-3xl"
        aria-hidden="true"
      />
      <Card className="relative max-w-md w-full text-center p-8 space-y-5">
        <div className="flex justify-center">
          <ProductMark variant="rides" />
        </div>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-card border border-app-border bg-app-elevated text-app-accent">
          <WifiOff size={24} aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl text-app-text">{t('common.offline')}</h1>
          <p className="text-sm text-app-muted">Revisa tu conexión a internet y vuelve a intentarlo.</p>
        </div>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Reintentar conexión
        </Button>
      </Card>
    </div>
  )
}
