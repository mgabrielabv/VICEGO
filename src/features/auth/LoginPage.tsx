import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ProductMark } from '../../app/shells/ProductMark'
import { useQuery } from '@tanstack/react-query'
import { ApiError, fetchCities, loginRequest, registerRequest } from '../../shared/api/client'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { Button, Card, Input, Select } from '../../shared/ui'
import { loginSchema, registerSchema, type LoginForm, type RegisterForm } from './schemas'

type LocationState = { from?: { pathname?: string; search?: string } } | null

type Mode = 'login' | 'register'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('login')
  const [serverError, setServerError] = useState<string | null>(null)

  const isAuthenticated = useSessionStore((state) => state.isAuthenticated)
  const loginSession = useSessionStore((state) => state.loginSession)
  const onboardingDone = useAppStore((state) => state.onboardingDone)

  const from = (location.state as LocationState)?.from
  const deepLink =
    from?.pathname && !from.pathname.startsWith('/auth')
      ? `${from.pathname}${from.search ?? ''}`
      : null
  const destination = !onboardingDone ? '/onboarding' : (deepLink ?? '/')

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  })

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      idCard: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      birthDate: '',
      cityId: 0,
      username: '',
      password: '',
      confirmPassword: '',
    },
  })

  const citiesQuery = useQuery({
    queryKey: ['auth', 'cities', 'Zulia'],
    queryFn: () => fetchCities('Zulia'),
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    const cities = citiesQuery.data
    if (!cities?.length) return
    const first = cities[0]
    if (!first) return
    const current = registerForm.getValues('cityId')
    if (!cities.some((city) => city.id === current)) {
      registerForm.setValue('cityId', first.id, { shouldValidate: true })
    }
  }, [citiesQuery.data, registerForm])

  if (isAuthenticated) return <Navigate to={destination} replace />

  const errorMessage = (error: unknown, fallback: string) =>
    error instanceof ApiError ? error.message : fallback

  const onLogin = async (values: LoginForm) => {
    setServerError(null)
    try {
      const session = await loginRequest(values.identifier, values.password)
      loginSession(session)
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(errorMessage(error, t('auth.loginError')))
    }
  }

  const onRegister = async (values: RegisterForm) => {
    setServerError(null)
    try {
      await registerRequest({
        idCard: values.idCard,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        ...(values.birthDate ? { birthDate: values.birthDate } : {}),
        cityId: values.cityId,
        username: values.username,
        password: values.password,
      })
      const session = await loginRequest(values.username, values.password)
      loginSession(session)
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(errorMessage(error, t('auth.registerError')))
    }
  }

  const loginSubmitting = loginForm.formState.isSubmitting
  const registerSubmitting = registerForm.formState.isSubmitting

  return (
    <div
      data-app="go"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-app-bg p-6 text-app-text"
    >
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-app-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <Card
        className={`relative w-full space-y-6 p-6 md:p-8 ${mode === 'register' ? 'max-w-2xl' : 'max-w-md'}`}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-3">
            <ProductMark variant="go" />
            <span className="text-app-border-strong" aria-hidden="true">
              ·
            </span>
            <ProductMark variant="rides" compact />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-app-muted">
              Una cuenta · Dos experiencias
            </p>
            <h1 className="mt-1 font-display text-2xl text-app-text">
              {mode === 'login' ? t('auth.title') : t('auth.registerTitle')}
            </h1>
            <p className="mt-1 text-sm text-app-muted">
              {mode === 'login' ? t('auth.subtitle') : t('auth.registerSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-chip bg-app-elevated p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login')
              setServerError(null)
            }}
            className={`rounded-chip px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'login' ? 'bg-app-accent text-white shadow-sm' : 'text-app-muted hover:text-app-text'
            }`}
          >
            {t('auth.signIn')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register')
              setServerError(null)
            }}
            className={`rounded-chip px-3 py-2 text-sm font-semibold transition-colors ${
              mode === 'register' ? 'bg-app-accent text-white shadow-sm' : 'text-app-muted hover:text-app-text'
            }`}
          >
            {t('auth.createAccount')}
          </button>
        </div>

        {mode === 'login' ? (
          <form
            onSubmit={loginForm.handleSubmit(onLogin)}
            className="space-y-4"
            noValidate
          >
            <Input
              {...loginForm.register('identifier')}
              label={t('auth.identifier')}
              placeholder="admin_prueba o tu@correo.com"
              autoComplete="username"
              error={loginForm.formState.errors.identifier?.message}
            />
            <Input
              {...loginForm.register('password')}
              type="password"
              label={t('auth.password')}
              placeholder="••••••••"
              autoComplete="current-password"
              error={loginForm.formState.errors.password?.message}
            />
            {serverError && (
              <p className="text-sm text-app-danger" role="alert">
                {serverError}
              </p>
            )}
            <Button type="submit" className="w-full" loading={loginSubmitting}>
              {t('auth.signIn')}
            </Button>
            <p className="text-center text-xs text-app-muted">{t('auth.demoHint')}</p>
          </form>
        ) : (
          <form
            onSubmit={registerForm.handleSubmit(onRegister)}
            className="grid gap-4 sm:grid-cols-2"
            noValidate
          >
            <Input
              {...registerForm.register('firstName')}
              label={t('auth.firstName')}
              autoComplete="given-name"
              error={registerForm.formState.errors.firstName?.message}
            />
            <Input
              {...registerForm.register('lastName')}
              label={t('auth.lastName')}
              autoComplete="family-name"
              error={registerForm.formState.errors.lastName?.message}
            />
            <Input
              {...registerForm.register('idCard')}
              label={t('auth.idCard')}
              placeholder="V-12345678"
              error={registerForm.formState.errors.idCard?.message}
            />
            <Input
              {...registerForm.register('phone')}
              label={t('auth.phone')}
              placeholder="+58 412 000 0000"
              autoComplete="tel"
              error={registerForm.formState.errors.phone?.message}
            />
            <Input
              {...registerForm.register('email')}
              type="email"
              label={t('auth.email')}
              placeholder="tu@correo.com"
              autoComplete="email"
              error={registerForm.formState.errors.email?.message}
            />
            <Input
              {...registerForm.register('username')}
              label={t('auth.username')}
              placeholder="mi_usuario"
              autoComplete="username"
              error={registerForm.formState.errors.username?.message}
            />
            <Input
              {...registerForm.register('password')}
              type="password"
              label={t('auth.password')}
              autoComplete="new-password"
              error={registerForm.formState.errors.password?.message}
            />
            <Input
              {...registerForm.register('confirmPassword')}
              type="password"
              label={t('auth.confirmPassword')}
              autoComplete="new-password"
              error={registerForm.formState.errors.confirmPassword?.message}
            />
            <Input
              {...registerForm.register('birthDate')}
              type="date"
              label={t('auth.birthDate')}
              error={registerForm.formState.errors.birthDate?.message}
            />
            <Select
              {...registerForm.register('cityId', { valueAsNumber: true })}
              label={t('auth.cityId')}
              hint={citiesQuery.isError ? t('auth.cityLoadError') : t('auth.cityHint')}
              error={registerForm.formState.errors.cityId?.message}
              disabled={citiesQuery.isLoading || citiesQuery.isError}
            >
              <option value={0} disabled>
                {citiesQuery.isLoading ? t('auth.cityLoading') : t('auth.cityPlaceholder')}
              </option>
              {(citiesQuery.data ?? []).map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </Select>
            {serverError && (
              <p className="text-sm text-app-danger sm:col-span-2" role="alert">
                {serverError}
              </p>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full" loading={registerSubmitting}>
                {t('auth.submitRegister')}
              </Button>
            </div>
          </form>
        )}

        <div className="border-t border-app-border pt-4 text-center text-xs text-app-muted">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setServerError(null)
            }}
            className="font-medium text-app-accent transition-colors hover:text-app-accent/80"
          >
            {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}
          </button>
        </div>
      </Card>
    </div>
  )
}
