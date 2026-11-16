import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { useAppSwitch } from '../switch/useAppSwitch'

export default function ProfilePage() {
  const { t } = useTranslation()
  const { user, logout } = useSessionStore()
  const liveActivity = useAppStore((s) => s.liveActivity)
  const lastProduct = useAppStore((s) => s.lastProduct)
  const { switchTo } = useAppSwitch()

  return (
    <div className="p-4 md:p-8 space-y-4 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl text-vice-text">{t('profile.title')}</h1>
      <Card className="p-5 space-y-2">
        <div className="text-vice-text font-semibold">{user?.name ?? 'Vice User'}</div>
        <div className="text-sm text-vice-muted">{user?.email ?? user?.phone}</div>
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-vice-text">Cambiar de app</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <button type="button" onClick={() => switchTo({ to: 'go' })} className="text-left glass rounded-card p-4 border border-white/10 hover:bg-white/5 space-y-2" aria-label="Abrir ViceGO">
            <BrandLogo variant="go" size={140} animated={false} />
            <div className="text-sm text-vice-muted">Pide comida con ambiente atardecer.</div>
            {liveActivity?.app === 'go' && <div className="text-xs text-vice-orange">Actividad en vivo</div>}
            {lastProduct === 'go' && <div className="text-xs text-vice-muted">App reciente</div>}
          </button>
          <button type="button" onClick={() => switchTo({ to: 'rides' })} className="text-left glass rounded-card p-4 border border-white/10 hover:bg-white/5 space-y-2" aria-label="Abrir ViceRides">
            <BrandLogo variant="rides" size={140} animated={false} />
            <div className="text-sm text-vice-muted">Viajes en una ciudad nocturna neón.</div>
            {liveActivity?.app === 'rides' && <div className="text-xs text-vice-cyan">Actividad en vivo</div>}
            {lastProduct === 'rides' && <div className="text-xs text-vice-muted">App reciente</div>}
          </button>
        </div>
      </Card>

      <div className="grid gap-3">
        <Link to="/profile/addresses" className="glass rounded-card p-4 hover:bg-white/10">{t('profile.addresses')}</Link>
        <Link to="/profile/payments" className="glass rounded-card p-4 hover:bg-white/10">{t('profile.payments')}</Link>
        <Link to="/profile/settings" className="glass rounded-card p-4 hover:bg-white/10">{t('profile.settings')}</Link>
      </div>
      <Button variant="secondary" onClick={logout}>{t('auth.logout')}</Button>
    </div>
  )
}
