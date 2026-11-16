import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Chip } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'
import { useInstallPrompt } from '../../shared/lib/useInstallPrompt'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { theme, setTheme, requestTutorial, hapticsEnabled, soundEnabled, setHapticsEnabled, setSoundEnabled } = useAppStore()
  const { canPrompt, install } = useInstallPrompt()

  const changeLang = (lng: string) => {
    void i18n.changeLanguage(lng)
    localStorage.setItem('vice-lang', lng)
  }

  return (
    <div className="p-4 md:p-8 space-y-4 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl text-vice-text">{t('settings.title')}</h1>
      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-vice-text">{t('settings.theme')}</h2>
        <div className="flex gap-2">
          <Chip selected={theme === 'dark'} onClick={() => setTheme('dark')}>{t('settings.dark')}</Chip>
          <Chip selected={theme === 'light'} onClick={() => setTheme('light')}>{t('settings.light')}</Chip>
        </div>
      </Card>
      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-vice-text">{t('settings.language')}</h2>
        <div className="flex gap-2">
          <Chip selected={i18n.language.startsWith('es')} onClick={() => changeLang('es')}>ES</Chip>
          <Chip selected={i18n.language.startsWith('en')} onClick={() => changeLang('en')}>EN</Chip>
        </div>
      </Card>
      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-vice-text">{t('settings.accessibility')}</h2>
        <p className="text-sm text-vice-muted">{t('settings.reducedMotion')}</p>
      </Card>
      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-vice-text">Sonido y háptica</h2>
        <p className="text-sm text-vice-muted">Opcional, desactivado por defecto. Respeta preferencias del sistema.</p>
        <div className="flex flex-wrap gap-2">
          <Chip selected={hapticsEnabled} onClick={() => setHapticsEnabled(!hapticsEnabled)}>
            Vibración: {hapticsEnabled ? 'Activada' : 'Desactivada'}
          </Chip>
          <Chip selected={soundEnabled} onClick={() => setSoundEnabled(!soundEnabled)}>
            Sonido: {soundEnabled ? 'Activado' : 'Desactivado'}
          </Chip>
        </div>
      </Card>
      <Card className="p-5 space-y-3 flex flex-col items-start gap-3">
        <h2 className="font-semibold text-vice-text">App</h2>
        <Button variant="secondary" onClick={() => { requestTutorial(); navigate('/onboarding') }}>{t('settings.tutorial')}</Button>
        <Button variant="ghost" onClick={() => canPrompt ? void install() : alert('Usa el menú del navegador para instalar')}>
          {t('settings.install')}
        </Button>
      </Card>
    </div>
  )
}
