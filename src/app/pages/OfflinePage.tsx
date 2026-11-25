import { useTranslation } from 'react-i18next'
import { BrandLogo } from '../../shared/brand'
import { Card } from '../../shared/ui'

export default function OfflinePage() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="max-w-md w-full text-center p-8 space-y-4">
        <BrandLogo variant="rides" size={180} />
        <h1 className="font-display text-2xl text-vice-text">{t('common.offline')}</h1>
        <p className="text-vice-muted">Revisa tu conexión y vuelve a intentarlo.</p>
      </Card>
    </div>
  )
}
