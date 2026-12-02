import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ProductMark } from '../../app/shells/ProductMark'
import { useReducedMotion } from '../../shared/hooks/useReducedMotion'
import { useAppStore } from '../../shared/stores/appStore'
import {
  Button,
  Card,
  GoFastFoodIcon,
  GoPaymentIcon,
  GoTrackingIcon,
  RidesCarIcon,
} from '../../shared/ui'

const steps = [
  { key: 'step1', app: 'go', Icon: GoFastFoodIcon, tag: 'ViceGO · Delivery' },
  { key: 'step2', app: 'rides', Icon: RidesCarIcon, tag: 'ViceRides · Movilidad' },
  { key: 'step3', app: 'go', Icon: GoTrackingIcon, tag: 'Tiempo real' },
  { key: 'step4', app: 'rides', Icon: GoPaymentIcon, tag: 'Cuenta única VICE' },
] as const

export default function OnboardingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const setOnboardingDone = useAppStore((s) => s.setOnboardingDone)
  const [i, setI] = useState(0)
  const step = steps[i]!
  const StepIcon = step.Icon

  const finish = () => {
    setOnboardingDone(true)
    navigate('/', { replace: true })
  }

  return (
    <div
      data-app={step.app}
      className="relative min-h-screen flex items-center justify-center bg-app-bg p-6 text-app-text overflow-hidden transition-colors duration-300"
    >
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-app-accent/15 blur-3xl transition-colors duration-300"
        aria-hidden="true"
      />
      <Card className="relative w-full max-w-lg space-y-6 p-6 md:p-8">
        <div className="flex items-center justify-between gap-3">
          <ProductMark variant={step.app} />
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-app-muted">
            {i + 1} / {steps.length}
          </span>
        </div>

        <div className="flex gap-2" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={steps.length}>
          {steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Paso ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-chip transition-colors duration-200 ${
                idx <= i ? 'bg-app-accent' : 'bg-app-border-strong'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0.1 : 0.22 }}
            className="flex flex-col items-center py-6 text-center space-y-4"
          >
            <div className="grid h-20 w-20 place-items-center rounded-card border border-app-accent/30 bg-app-accent/12 text-app-accent shadow-accent">
              <StepIcon size={36} />
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-app-accent">{step.tag}</p>
            <h1 className="font-display text-2xl md:text-3xl text-app-text">{t(`onboarding.${step.key}`)}</h1>
            <p className="max-w-sm text-sm md:text-base text-app-muted">{t(`onboarding.${step.key}d`)}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between border-t border-app-border pt-4">
          <button
            type="button"
            className="text-sm font-medium text-app-muted transition-colors hover:text-app-text"
            onClick={finish}
          >
            {t('onboarding.skip')}
          </button>
          <div className="flex items-center gap-2">
            {i > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setI(i - 1)}>
                Atrás
              </Button>
            )}
            <Button onClick={() => (i < steps.length - 1 ? setI(i + 1) : finish())}>
              {i < steps.length - 1 ? t('onboarding.next') : t('onboarding.start')}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
