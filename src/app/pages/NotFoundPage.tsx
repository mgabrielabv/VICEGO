import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="max-w-md w-full text-center p-8 space-y-4">
        <BrandLogo variant="go" size={180} />
        <h1 className="font-display text-2xl text-vice-text">404</h1>
        <p className="text-vice-muted">{t('common.notFound')}</p>
        <Link to="/"><Button>{t('common.backHome')}</Button></Link>
      </Card>
    </div>
  )
}
