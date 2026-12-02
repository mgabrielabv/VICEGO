import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { ProductMark } from '../../app/shells/ProductMark'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { Badge, Button, Card, Input } from '../../shared/ui'

const schema = z.object({ code: z.string().length(6, 'Debe tener 6 dígitos') })
type Form = z.infer<typeof schema>

type LocationState = { from?: { pathname?: string; search?: string } } | null

export default function OtpPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { pendingContact, login, isAuthenticated } = useSessionStore()
  const { onboardingDone } = useAppStore()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const stateFrom = (location.state as LocationState)?.from
  const deepLink =
    stateFrom?.pathname && !stateFrom.pathname.startsWith('/auth')
      ? `${stateFrom.pathname}${stateFrom.search ?? ''}`
      : null

  // Default destination is the VICE home; deep links always win.
  const destination = !onboardingDone ? '/onboarding' : (deepLink ?? '/')

  if (isAuthenticated) return <Navigate to={destination} replace />
  if (!pendingContact) return <Navigate to="/auth" replace state={location.state} />

  const onSubmit = async (data: Form) => {
    setServerError(null)
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: data.code, contact: pendingContact.value }),
    })
    const json = await res.json()
    if (!res.ok || !json.ok) {
      setServerError(t('auth.invalidCode'))
      return
    }
    login(json.user)
    const app = useAppStore.getState()
    const dest = !app.onboardingDone ? '/onboarding' : (deepLink ?? '/')
    navigate(dest, { replace: true })
  }

  return (
    <div data-app="go" className="relative min-h-screen flex items-center justify-center bg-app-bg p-6 text-app-text overflow-hidden">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-app-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <Card className="relative w-full max-w-md space-y-6 p-6 md:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <ProductMark variant="go" />
          <div>
            <h1 className="font-display text-2xl text-app-text">{t('auth.otpTitle')}</h1>
            <p className="mt-1 text-sm text-app-muted">
              {t('auth.otpSubtitle')} ({pendingContact.value})
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            {...register('code')}
            label={t('auth.otpCode')}
            inputMode="numeric"
            maxLength={6}
            className="text-center tracking-[0.45em] font-semibold"
            placeholder="123456"
            autoComplete="one-time-code"
            error={errors.code?.message ?? serverError ?? undefined}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            {t('auth.verify')}
          </Button>
        </form>
        <div className="flex items-center justify-between border-t border-app-border pt-4 text-xs text-app-muted">
          <button type="button" onClick={() => navigate('/auth', { state: location.state })} className="hover:text-app-text transition-colors">
            Cambiar contacto
          </button>
          <Badge tone="neutral">Demo: 123456</Badge>
        </div>
      </Card>
    </div>
  )
}
