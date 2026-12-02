import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ProductMark } from '../shells/ProductMark'
import { Button, Card } from '../../shared/ui'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div data-app="go" className="relative min-h-screen flex items-center justify-center bg-app-bg p-6 text-app-text overflow-hidden">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-app-accent/12 blur-3xl"
        aria-hidden="true"
      />
      <Card className="relative max-w-md w-full text-center p-8 space-y-5">
        <div className="flex justify-center">
          <ProductMark variant="go" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-app-accent">Error 404</p>
          <h1 className="font-display text-3xl text-app-text">Ruta no encontrada</h1>
          <p className="text-sm text-app-muted">{t('common.notFound')}</p>
        </div>
        <Link to="/" className="inline-block">
          <Button>{t('common.backHome')}</Button>
        </Link>
      </Card>
    </div>
  )
}
