import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'

const schema = z.object({ code: z.string().length(6, 'Debe tener 6 dígitos') })
type Form = z.infer<typeof schema>

export default function OtpPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pendingContact, login, isAuthenticated } = useSessionStore()
  const { onboardingDone, lastProduct } = useAppStore()
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const destination = !onboardingDone ? '/onboarding' : (lastProduct === 'rides' ? '/rides' : '/go')

  if (isAuthenticated) return <Navigate to={destination} replace />
  if (!pendingContact) return <Navigate to="/auth" replace />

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
    const dest = !app.onboardingDone ? '/onboarding' : (app.lastProduct === 'rides' ? '/rides' : '/go')
    navigate(dest, { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 space-y-5">
        <div className="flex justify-center">
          <BrandLogo variant="go" size={160} />
        </div>
        <div className="text-center">
          <h1 className="font-display text-2xl text-vice-text">{t('auth.otpTitle')}</h1>
          <p className="text-vice-muted text-sm mt-1">{t('auth.otpSubtitle')} ({pendingContact.value})</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <label className="block space-y-1">
            <span className="text-sm text-vice-text">{t('auth.otpCode')}</span>
            <input
              {...register('code')}
              inputMode="numeric"
              maxLength={6}
              className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text tracking-[0.4em] text-center"
              placeholder="123456"
              autoComplete="one-time-code"
            />
            {errors.code && <span className="text-xs text-vice-danger">{errors.code.message}</span>}
            {serverError && <span className="text-xs text-vice-danger block">{serverError}</span>}
          </label>
          <Button type="submit" className="w-full" loading={isSubmitting}>{t('auth.verify')}</Button>
        </form>
        <p className="text-xs text-vice-muted text-center">Demo: código 123456</p>
      </Card>
    </div>
  )
}
