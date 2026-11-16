import { motion } from 'framer-motion'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'

const steps = [
  { key: 'step1', icon: '🍽️' },
  { key: 'step2', icon: '🚗' },
  { key: 'step3', icon: '📍' },
  { key: 'step4', icon: '💳' },
] as const

export default function OnboardingPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setOnboardingDone = useAppStore((s) => s.setOnboardingDone)
  const [i, setI] = useState(0)
  const step = steps[i]!
  const finish = () => {
    setOnboardingDone(true)
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-sunset">
      <Card className="w-full max-w-lg p-6 md:p-8 space-y-6">
        <div className="flex justify-center">
          <BrandLogo variant={i % 2 === 0 ? 'go' : 'rides'} size={160} />
        </div>
        <div className="flex gap-2">
          {steps.map((_, idx) => (
            <div key={idx} className={`h-1.5 flex-1 rounded-chip ${idx <= i ? 'bg-vice-pink' : 'bg-white/20'}`} />
          ))}
        </div>
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3 py-6">
          <div className="text-6xl" aria-hidden="true">{step.icon}</div>
          <h1 className="font-display text-2xl text-vice-text">{t(`onboarding.${step.key}`)}</h1>
          <p className="text-vice-muted">{t(`onboarding.${step.key}d`)}</p>
        </motion.div>
        <div className="flex justify-between items-center">
          <button className="text-sm text-vice-muted hover:text-vice-text" onClick={finish}>{t('onboarding.skip')}</button>
          <Button onClick={() => (i < steps.length - 1 ? setI(i + 1) : finish())}>
            {i < steps.length - 1 ? t('onboarding.next') : t('onboarding.start')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
