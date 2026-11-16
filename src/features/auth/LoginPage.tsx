import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'
import { useSessionStore } from '../../shared/stores/sessionStore'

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
  const setPendingContact = useSessionStore((s) => s.setPendingContact)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: Form) => {
    const type = data.contact.includes('@') ? 'email' : 'phone'
    await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact: data.contact }) })
    setPendingContact({ type, value: data.contact })
    navigate('/auth/otp')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 space-y-5">
        <div className="flex justify-center">
          <BrandLogo variant="go" size={180} />
        </div>
        <div className="text-center">
          <h1 className="font-display text-2xl text-vice-text">{t('auth.title')}</h1>
          <p className="text-vice-muted text-sm mt-1">{t('auth.subtitle')}</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <label className="block space-y-1">
            <span className="text-sm text-vice-text">{t('auth.email')} / {t('auth.phone')}</span>
            <input
              {...register('contact')}
              className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text placeholder:text-vice-muted"
              placeholder="tu@correo.com o +58..."
              autoComplete="username"
            />
            {errors.contact && <span className="text-xs text-vice-danger">{errors.contact.message}</span>}
          </label>
          <Button type="submit" className="w-full" loading={isSubmitting}>{t('auth.continue')}</Button>
        </form>
      </Card>
    </div>
  )
}
