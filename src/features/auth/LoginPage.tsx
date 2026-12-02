import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { ProductMark } from '../../app/shells/ProductMark'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { Button, Card, Input } from '../../shared/ui'

const schema = z.object({
  contact: z
    .string()
    .min(3, 'Requerido')
    .refine((v) => /@/.test(v) || /^[0-9+]{7,}$/.test(v), 'Ingresa un correo o teléfono válido'),
})

type Form = z.infer<typeof schema>

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const setPendingContact = useSessionStore((s) => s.setPendingContact)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: Form) => {
    const type = data.contact.includes('@') ? 'email' : 'phone'
    await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: data.contact }),
    })
    setPendingContact({ type, value: data.contact })
    navigate('/auth/otp', { state: location.state })
  }

  return (
    <div data-app="go" className="relative min-h-screen flex items-center justify-center bg-app-bg p-6 text-app-text overflow-hidden">
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-app-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <Card className="relative w-full max-w-md space-y-6 p-6 md:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-3">
            <ProductMark variant="go" />
            <span className="text-app-border-strong" aria-hidden="true">·</span>
            <ProductMark variant="rides" compact />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-app-muted">Una cuenta · Dos experiencias</p>
            <h1 className="mt-1 font-display text-2xl text-app-text">{t('auth.title')}</h1>
            <p className="mt-1 text-sm text-app-muted">{t('auth.subtitle')}</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            {...register('contact')}
            label={`${t('auth.email')} / ${t('auth.phone')}`}
            placeholder="tu@correo.com o +58..."
            autoComplete="username"
            error={errors.contact?.message}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            {t('auth.continue')}
          </Button>
        </form>
      </Card>
    </div>
  )
}
