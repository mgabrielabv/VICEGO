import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import logoGo from '../../assets/brand/logo_vicego.png'
import logoRides from '../../assets/brand/logo_vicerides.png'
import logoVice from '../../assets/brand/logo_vice.png'
import { ApiError, fetchCities, loginRequest, registerRequest } from '../../shared/api/client'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { cn } from '../../shared/lib/cn'
import { CITY } from '../../shared/lib/constants'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { Button, Card, Input, Select } from '../../shared/ui'
import { AuthBrandPanel } from './components/AuthBrandPanel'
import { AuthStepper } from './components/AuthStepper'
import { PasswordField } from './components/PasswordField'
import { loginSchema, registerSchema, type LoginForm, type RegisterForm } from './schemas'

type LocationState = { from?: { pathname?: string; search?: string } } | null

type Mode = 'login' | 'register'
type RegisterStep = 0 | 1 | 2

type ReadySummary = {
  firstName: string
  cityName: string
}

type PendingCredentials = {
  identifier: string
  password: string
}

const ACCOUNT_FIELDS = [
  'firstName',
  'lastName',
  'idCard',
  'phone',
  'email',
  'username',
  'birthDate',
] as const

const SECURITY_FIELDS = ['password', 'confirmPassword'] as const

const STEP_COPY = [
  { title: 'auth.accountTitle', subtitle: 'auth.accountSubtitle' },
  { title: 'auth.securityTitle', subtitle: 'auth.securitySubtitle' },
  { title: 'auth.profileTitle', subtitle: 'auth.profileSubtitle' },
] as const

function FormAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-input border border-app-danger/30 bg-app-danger/10 p-3 text-sm text-app-danger"
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const reduced = useReducedMotion()

  const [mode, setMode] = useState<Mode>('login')
  const [registerStep, setRegisterStep] = useState<RegisterStep>(0)
  const [preference, setPreference] = useState<'go' | 'rides'>('go')
  const [serverError, setServerError] = useState<string | null>(null)
  const [ready, setReady] = useState<ReadySummary | null>(null)
  const [pending, setPending] = useState<PendingCredentials | null>(null)
  const [readyError, setReadyError] = useState<string | null>(null)
  const [readyLoading, setReadyLoading] = useState(false)

  const isAuthenticated = useSessionStore((state) => state.isAuthenticated)
  const loginSession = useSessionStore((state) => state.loginSession)
  const onboardingDone = useAppStore((state) => state.onboardingDone)
  const setLastProduct = useAppStore((state) => state.setLastProduct)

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
    mode: 'onTouched',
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
    enabled: mode === 'register',
  })

  useEffect(() => {
    const cities = citiesQuery.data
    if (!cities?.length) return
    const current = registerForm.getValues('cityId')
    if (cities.some((city) => city.id === current)) return

    // La ciudad base del producto manda sobre el orden alfabético del catálogo.
    const preferred =
      cities.find((city) => city.name.toLowerCase() === CITY.name.toLowerCase()) ?? cities[0]
    if (!preferred) return
    registerForm.setValue('cityId', preferred.id, { shouldValidate: true })
  }, [citiesQuery.data, registerForm])

  if (isAuthenticated && !ready) return <Navigate to={destination} replace />

  const errorMessage = (error: unknown, fallback: string) =>
    error instanceof ApiError ? error.message : fallback

  const loginSubmitting = loginForm.formState.isSubmitting
  const registerSubmitting = registerForm.formState.isSubmitting
  const password = registerForm.watch('password')
  const confirmPassword = registerForm.watch('confirmPassword')
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword
  const stepCopy = STEP_COPY[registerStep]

  const switchMode = (next: Mode) => {
    setMode(next)
    setServerError(null)
    if (next === 'register') setRegisterStep(0)
  }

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
      const cityName = citiesQuery.data?.find((city) => city.id === values.cityId)?.name ?? ''
      setPending({ identifier: values.username, password: values.password })
      setReady({ firstName: values.firstName.trim(), cityName })
      setReadyError(null)
    } catch (error) {
      setServerError(errorMessage(error, t('auth.registerError')))
    }
  }

  const enterVice = async () => {
    if (!pending) return
    setReadyError(null)
    setReadyLoading(true)
    try {
      const session = await loginRequest(pending.identifier, pending.password)
      loginSession(session)
      setLastProduct(preference)
      navigate(destination, { replace: true })
    } catch (error) {
      setReadyError(errorMessage(error, t('auth.loginError')))
    } finally {
      setReadyLoading(false)
    }
  }

  const goNext = async () => {
    setServerError(null)
    const fields = registerStep === 0 ? ACCOUNT_FIELDS : SECURITY_FIELDS
    const valid = await registerForm.trigger([...fields])
    if (valid) setRegisterStep((step) => Math.min(step + 1, 2) as RegisterStep)
  }

  const goBack = () => {
    setServerError(null)
    setRegisterStep((step) => Math.max(step - 1, 0) as RegisterStep)
  }

  const motionProps = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.01 },
      }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.2, ease: 'easeOut' as const },
      }

  return (
    <div data-app="go" className="relative min-h-screen overflow-hidden bg-app-bg text-app-text">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-app-accent/10 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-app-accent-2/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-6 md:px-8 md:py-10">
        <header className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-[#090817] px-3 py-1.5 shadow-sm ring-1 ring-white/10">
            <img src={logoVice} alt="VICE" className="h-6 w-auto object-contain" />
          </span>
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-app-muted sm:inline">
              {t('auth.ecosystem')}
            </span>
            {!onboardingDone ? (
              <Link
                to="/onboarding"
                className="rounded-chip border border-app-border-strong bg-app-surface px-3 py-1.5 text-xs font-semibold text-app-text shadow-sm transition-colors hover:border-app-accent/50 hover:text-app-accent"
              >
                {t('auth.tour')}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-chip border border-app-border bg-app-surface px-3 py-1.5 text-xs font-medium text-app-muted">
                <ShieldCheck size={14} className="text-app-accent-2" aria-hidden="true" />
                {t('auth.secure')}
              </span>
            )}
          </div>
        </header>

        <main className="grid flex-1 items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
          <AuthBrandPanel />

          <Card className="relative w-full overflow-hidden p-5 md:p-7">
            {ready ? (
              <div className="flex flex-col items-center gap-5 text-center">
                <span className="grid h-20 w-20 place-items-center rounded-full border border-app-accent/30 bg-app-accent/10 text-app-accent shadow-accent">
                  <CheckCircle2 size={42} aria-hidden="true" />
                </span>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-app-accent-2">
                    {t('auth.readyEyebrow')}
                  </p>
                  <h1 className="font-display text-2xl text-app-text text-balance">
                    {t('auth.readyTitle', { name: ready.firstName })}
                  </h1>
                  <p className="text-sm text-app-muted text-pretty">{t('auth.readySubtitle')}</p>
                </div>

                <div className="w-full rounded-card border border-app-border bg-app-elevated/60 p-4 text-left">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-app-muted">{t('auth.summaryZone')}</span>
                    <span className="font-semibold text-app-text">{ready.cityName || '—'}</span>
                  </div>
                  <div className="my-3 h-px bg-app-border" aria-hidden="true" />
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-app-muted">{t('auth.summaryServices')}</span>
                    <span className="font-semibold text-app-accent">{t('auth.servicesBoth')}</span>
                  </div>
                </div>

                {readyError && <FormAlert message={readyError} />}

                <Button
                  type="button"
                  className="w-full"
                  loading={readyLoading}
                  disabled={!pending}
                  onClick={() => void enterVice()}
                >
                  {t('auth.enter')}
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <>
                <div
                  className="grid grid-cols-2 gap-1 rounded-chip bg-app-elevated p-1"
                  role="tablist"
                  aria-label={t('auth.tabsLabel')}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    disabled={loginSubmitting || registerSubmitting}
                    onClick={() => switchMode('login')}
                    className={cn(
                      'rounded-chip px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60',
                      mode === 'login'
                        ? 'bg-app-accent text-white shadow-sm'
                        : 'text-app-muted hover:text-app-text',
                    )}
                  >
                    {t('auth.signIn')}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    disabled={loginSubmitting || registerSubmitting}
                    onClick={() => switchMode('register')}
                    className={cn(
                      'rounded-chip px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60',
                      mode === 'register'
                        ? 'bg-app-accent text-white shadow-sm'
                        : 'text-app-muted hover:text-app-text',
                    )}
                  >
                    {t('auth.createAccount')}
                  </button>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${mode}-${mode === 'register' ? registerStep : 0}`}
                    {...motionProps}
                    className="mt-5"
                  >
                    {mode === 'login' ? (
                      <div className="space-y-5">
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-app-accent-2">
                            {t('auth.accountLabel')}
                          </p>
                          <h1 className="font-display text-2xl text-app-text">{t('auth.loginTitle')}</h1>
                          <p className="text-sm text-app-muted">{t('auth.loginSubtitle')}</p>
                        </div>

                        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4" noValidate>
                          <Input
                            {...loginForm.register('identifier')}
                            label={t('auth.identifier')}
                            placeholder={t('auth.identifierPlaceholder')}
                            autoComplete="username"
                            leading={<User size={16} />}
                            error={loginForm.formState.errors.identifier?.message}
                          />
                          <PasswordField
                            {...loginForm.register('password')}
                            label={t('auth.password')}
                            placeholder="••••••••"
                            autoComplete="current-password"
                            error={loginForm.formState.errors.password?.message}
                          />

                          {serverError && <FormAlert message={serverError} />}

                          <Button type="submit" className="w-full" loading={loginSubmitting}>
                            {t('auth.signIn')}
                            <ArrowRight size={16} aria-hidden="true" />
                          </Button>

                          <div className="flex items-center justify-center gap-2 text-xs text-app-muted">
                            <ShieldCheck size={14} className="text-app-accent-2" aria-hidden="true" />
                            {t('auth.loginTrust')}
                          </div>
                          <p className="text-center text-xs text-app-muted">{t('auth.demoHint')}</p>
                        </form>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <AuthStepper
                          steps={[t('auth.stepAccount'), t('auth.stepSecurity'), t('auth.stepProfile')]}
                          current={registerStep}
                          label={t('auth.registerProgress')}
                        />

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-app-accent-2">
                              {t('auth.createAccount')}
                            </p>
                            <span className="text-[11px] font-medium tabular-nums text-app-muted">
                              {t('auth.stepOf', { current: registerStep + 1, total: 3 })}
                            </span>
                          </div>
                          <h1 className="font-display text-2xl text-app-text">{t(stepCopy.title)}</h1>
                          <p className="text-sm text-app-muted">{t(stepCopy.subtitle)}</p>
                        </div>

                        <form
                          onSubmit={registerForm.handleSubmit(onRegister)}
                          className="space-y-4"
                          noValidate
                        >
                          {registerStep === 0 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                              <Input
                                {...registerForm.register('firstName')}
                                label={t('auth.firstName')}
                                autoComplete="given-name"
                                leading={<User size={16} />}
                                error={registerForm.formState.errors.firstName?.message}
                              />
                              <Input
                                {...registerForm.register('lastName')}
                                label={t('auth.lastName')}
                                autoComplete="family-name"
                                leading={<User size={16} />}
                                error={registerForm.formState.errors.lastName?.message}
                              />
                              <Input
                                {...registerForm.register('idCard')}
                                label={t('auth.idCard')}
                                placeholder="V-12345678"
                                leading={<CreditCard size={16} />}
                                error={registerForm.formState.errors.idCard?.message}
                              />
                              <Input
                                {...registerForm.register('phone')}
                                label={t('auth.phone')}
                                placeholder="+58 412 000 0000"
                                autoComplete="tel"
                                leading={<Phone size={16} />}
                                error={registerForm.formState.errors.phone?.message}
                              />
                              <div className="sm:col-span-2">
                                <Input
                                  {...registerForm.register('email')}
                                  type="email"
                                  label={t('auth.email')}
                                  placeholder="tu@correo.com"
                                  autoComplete="email"
                                  leading={<Mail size={16} />}
                                  error={registerForm.formState.errors.email?.message}
                                />
                              </div>
                              <Input
                                {...registerForm.register('username')}
                                label={t('auth.username')}
                                placeholder="mi_usuario"
                                autoComplete="username"
                                leading={<AtSign size={16} />}
                                error={registerForm.formState.errors.username?.message}
                              />
                              <Input
                                {...registerForm.register('birthDate')}
                                type="date"
                                label={t('auth.birthDate')}
                                leading={<CalendarDays size={16} />}
                                error={registerForm.formState.errors.birthDate?.message}
                              />
                            </div>
                          )}

                          {registerStep === 1 && (
                            <div className="space-y-4">
                              <PasswordField
                                {...registerForm.register('password')}
                                label={t('auth.newPassword')}
                                placeholder={t('auth.newPasswordPlaceholder')}
                                autoComplete="new-password"
                                hint={t('auth.passwordHint')}
                                error={registerForm.formState.errors.password?.message}
                              />
                              <PasswordField
                                {...registerForm.register('confirmPassword')}
                                label={t('auth.confirmPassword')}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                hint={
                                  confirmPassword.length === 0
                                    ? undefined
                                    : passwordsMatch
                                      ? t('auth.passwordsMatch')
                                      : t('auth.passwordsMismatch')
                                }
                                hintTone={passwordsMismatch ? 'danger' : 'success'}
                                error={
                                  passwordsMismatch
                                    ? undefined
                                    : registerForm.formState.errors.confirmPassword?.message
                                }
                              />
                              <div className="rounded-input border border-app-border bg-app-elevated/60 p-3 text-xs leading-relaxed text-app-muted">
                                {t('auth.securityTip')}
                              </div>
                            </div>
                          )}

                          {registerStep === 2 && (
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Select
                                  {...registerForm.register('cityId', { valueAsNumber: true })}
                                  label={t('auth.zoneLabel')}
                                  hint={
                                    citiesQuery.isError ? t('auth.cityLoadError') : t('auth.cityHint')
                                  }
                                  error={registerForm.formState.errors.cityId?.message}
                                  disabled={citiesQuery.isLoading || citiesQuery.isError}
                                >
                                  <option value={0} disabled>
                                    {citiesQuery.isLoading
                                      ? t('auth.cityLoading')
                                      : t('auth.cityPlaceholder')}
                                  </option>
                                  {(citiesQuery.data ?? []).map((city) => (
                                    <option key={city.id} value={city.id}>
                                      {city.name}
                                    </option>
                                  ))}
                                </Select>
                                {citiesQuery.isError && (
                                  <button
                                    type="button"
                                    onClick={() => void citiesQuery.refetch()}
                                    className="text-xs font-semibold text-app-accent hover:underline"
                                  >
                                    {t('auth.retry')}
                                  </button>
                                )}
                              </div>

                              <div className="space-y-2">
                                <p className="text-sm font-medium text-app-text">
                                  {t('auth.serviceTitle')}
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    aria-pressed={preference === 'go'}
                                    onClick={() => setPreference('go')}
                                    className={cn(
                                      'flex flex-col items-start gap-2 rounded-input border p-3 text-left transition-all duration-200',
                                      preference === 'go'
                                        ? 'border-[#FF3D91] bg-[#FF3D91]/[0.06] shadow-sm'
                                        : 'border-app-border bg-app-elevated/50 hover:border-app-border-strong',
                                    )}
                                  >
                                    <img
                                      src={logoGo}
                                      alt="ViceGO"
                                      loading="lazy"
                                      decoding="async"
                                      className="h-5 w-auto object-contain"
                                    />
                                    <span className="text-[11px] leading-snug text-app-muted">
                                      {t('auth.heroGoTag')}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    aria-pressed={preference === 'rides'}
                                    onClick={() => setPreference('rides')}
                                    className={cn(
                                      'flex flex-col items-start gap-2 rounded-input border p-3 text-left transition-all duration-200',
                                      preference === 'rides'
                                        ? 'border-[#A855F7] bg-[#A855F7]/[0.06] shadow-sm'
                                        : 'border-app-border bg-app-elevated/50 hover:border-app-border-strong',
                                    )}
                                  >
                                    <img
                                      src={logoRides}
                                      alt="ViceRides"
                                      loading="lazy"
                                      decoding="async"
                                      className="h-5 w-auto object-contain"
                                    />
                                    <span className="text-[11px] leading-snug text-app-muted">
                                      {t('auth.heroRidesTag')}
                                    </span>
                                  </button>
                                </div>
                              </div>

                              <p className="text-xs leading-relaxed text-app-muted">
                                {t('auth.profileHint')}
                              </p>
                            </div>
                          )}

                          {serverError && <FormAlert message={serverError} />}

                          <div className="flex flex-col-reverse gap-2 sm:flex-row">
                            {registerStep > 0 && (
                              <Button
                                type="button"
                                variant="secondary"
                                className="sm:flex-1"
                                onClick={goBack}
                                disabled={registerSubmitting}
                              >
                                <ArrowLeft size={16} aria-hidden="true" />
                                {t('auth.back')}
                              </Button>
                            )}
                            {registerStep < 2 ? (
                              <Button
                                type="button"
                                className="sm:flex-[1.4]"
                                onClick={() => void goNext()}
                              >
                                {t('auth.continue')}
                                <ArrowRight size={16} aria-hidden="true" />
                              </Button>
                            ) : (
                              <Button
                                type="submit"
                                className="sm:flex-[1.4]"
                                loading={registerSubmitting}
                                disabled={citiesQuery.isLoading || citiesQuery.isError}
                              >
                                {t('auth.finishRegister')}
                                <CheckCircle2 size={16} aria-hidden="true" />
                              </Button>
                            )}
                          </div>
                        </form>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </Card>
        </main>

        <footer className="pb-1 text-center text-xs leading-relaxed text-app-muted">
          {t('auth.terms')}
        </footer>
      </div>
    </div>
  )
}
