import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button, Card, Chip, ToastViewport, type ToastItem } from '../../shared/ui'
import { useBcvRate } from '../../shared/hooks/useBcvRate'
import { formatRate } from '../../shared/lib/bcv'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { rate, updatedAt, isError: isRateError, refetch: refetchRate } = useBcvRate()
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const pushToast = (message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 3200)
  }

  const changeLang = (lng: string) => {
    void i18n.changeLanguage(lng)
    localStorage.setItem('vice-lang', lng)
    pushToast(lng === 'es' ? 'Idioma cambiado a español' : 'Language switched to English', 'success')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
      <header className="space-y-1">
        <Link to="/profile" className="text-xs font-medium uppercase tracking-[0.16em] text-app-muted hover:text-app-text">
          ← Perfil
        </Link>
        <h1 className="font-display text-2xl text-app-text md:text-3xl">{t('settings.title')}</h1>
      </header>

      <Card className="space-y-3 p-5">
        <h2 className="font-semibold text-app-text">{t('settings.language')}</h2>
        <div className="flex flex-wrap gap-2">
          <Chip selected={i18n.language.startsWith('es')} onClick={() => changeLang('es')}>
            Español (ES)
          </Chip>
          <Chip selected={i18n.language.startsWith('en')} onClick={() => changeLang('en')}>
            English (EN)
          </Chip>
        </div>
      </Card>

      <Card className="space-y-2 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-app-text">Moneda</h2>
          <Button size="sm" variant="ghost" onClick={() => void refetchRate()}>
            Actualizar
          </Button>
        </div>
        <p className="text-sm text-app-muted">
          Los precios se muestran en dólares y en bolívares a la tasa oficial del BCV.
        </p>
        <p className="text-sm text-app-text">
          {rate ? (
            <>
              1 USD = <span className="font-semibold tabular-nums">Bs {formatRate(rate)}</span>
            </>
          ) : isRateError ? (
            'No pudimos consultar la tasa BCV.'
          ) : (
            'Consultando la tasa BCV…'
          )}
        </p>
        {updatedAt && (
          <p className="text-xs text-app-muted">
            Tasa publicada el {new Date(updatedAt).toLocaleDateString('es-VE')}.
          </p>
        )}
      </Card>

      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))} />
    </div>
  )
}
