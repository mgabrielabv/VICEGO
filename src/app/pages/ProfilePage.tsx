import { ChevronRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ProductMark } from '../shells/ProductMark'
import {
  Badge,
  Button,
  Card,
  GoPaymentIcon,
  GoPinIcon,
  RidesShieldIcon,
} from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { logoutRequest } from '../../shared/api/client'
import { useAppSwitch } from '../switch/useAppSwitch'

export default function ProfilePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, logout } = useSessionStore()
  const liveActivity = useAppStore((s) => s.liveActivity)
  const lastProduct = useAppStore((s) => s.lastProduct)
  const { switchTo } = useAppSwitch()

  const handleLogout = () => {
    void logoutRequest()
    logout()
    navigate('/auth', { replace: true })
  }

  const initials = (user?.name ?? 'VU')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-muted">Cuenta VICE</p>
        <h1 className="font-display text-2xl text-app-text md:text-3xl">{t('profile.title')}</h1>
      </header>

      <Card className="flex items-center gap-4 p-5 md:p-6">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-app-accent/35 bg-app-accent/12 font-display text-lg text-app-accent">
          {initials}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-semibold text-lg text-app-text">
              {user?.username ?? user?.name ?? 'Vice User'}
            </h2>
            <Badge tone="accent">Cuenta única</Badge>
          </div>
          <p className="truncate text-sm text-app-muted">
            {user?.email ?? user?.phone ?? user?.username ?? 'Cuenta VICE'}
          </p>
        </div>
      </Card>

      {user?.profiles && user.profiles.length > 0 && (
        <Card className="space-y-3 p-5 md:p-6">
          <div className="space-y-1">
            <h2 className="font-display text-lg text-app-text">Perfiles activos</h2>
            <p className="text-xs text-app-muted">
              Los permisos de ViceGO y ViceRides dependen de los perfiles asignados a tu cuenta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.profiles.map((profile) => (
              <Badge key={profile.id} tone="accent">
                {profile.name}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <Card className="space-y-4 p-5 md:p-6">
        <div className="space-y-1">
          <h2 className="font-display text-lg text-app-text">Cambiar de experiencia</h2>
          <p className="text-xs text-app-muted">Tu sesión y direcciones se mantienen sincronizadas entre ambas apps.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            data-app="go"
            onClick={() => switchTo({ to: 'go' })}
            className="space-y-3 rounded-card border border-[#e7d8ca] bg-[#fffaf3] p-4 text-left text-[#171522] transition-colors hover:border-[#FF3D91]/60"
            aria-label="Abrir ViceGO"
          >
            <div className="flex items-center justify-between gap-2">
              <ProductMark variant="go" />
              {lastProduct === 'go' && <Badge tone="accent">Activa</Badge>}
            </div>
            <p className="text-xs leading-relaxed text-[#55465f]">
              Delivery editorial con energía tropical de Vice City.
            </p>
            {liveActivity?.app === 'go' && (
              <p className="text-xs font-medium text-[#9d2461]">Actividad en vivo · {liveActivity.message}</p>
            )}
          </button>

          <button
            type="button"
            data-app="rides"
            data-rides-dark="true"
            onClick={() => switchTo({ to: 'rides' })}
            className="space-y-3 rounded-card border border-app-border bg-app-bg p-4 text-left transition-colors hover:border-app-accent/60"
            aria-label="Abrir ViceRides"
          >
            <div className="flex items-center justify-between gap-2">
              <ProductMark variant="rides" />
              {lastProduct === 'rides' && <Badge tone="accent">Activa</Badge>}
            </div>
            <p className="text-xs leading-relaxed text-app-muted">
              Movilidad nocturna precisa inspirada en Leonida.
            </p>
            {liveActivity?.app === 'rides' && (
              <p className="text-xs font-medium text-app-accent">Actividad en vivo · {liveActivity.message}</p>
            )}
          </button>
        </div>
      </Card>

      <Card className="divide-y divide-app-border overflow-hidden">
        <Link
          to="/profile/addresses"
          className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-app-elevated/60"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-app-text">
            <GoPinIcon size={18} className="text-app-accent" />
            {t('profile.addresses')}
          </span>
          <ChevronRight size={17} className="text-app-muted" aria-hidden="true" />
        </Link>
        <Link
          to="/profile/payments"
          className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-app-elevated/60"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-app-text">
            <GoPaymentIcon size={18} className="text-app-accent" />
            {t('profile.payments')}
          </span>
          <ChevronRight size={17} className="text-app-muted" aria-hidden="true" />
        </Link>
        <Link
          to="/profile/settings"
          className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-app-elevated/60"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-app-text">
            <RidesShieldIcon size={18} className="text-app-accent" />
            {t('profile.settings')}
          </span>
          <ChevronRight size={17} className="text-app-muted" aria-hidden="true" />
        </Link>
      </Card>

      <Button variant="secondary" className="w-full sm:w-auto" onClick={handleLogout}>
        {t('auth.logout')}
      </Button>
    </div>
  )
}
