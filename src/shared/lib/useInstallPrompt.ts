import { useEffect, useMemo, useState } from 'react'
import { dismissForDays, getVisitCount, incrementVisitCount, shouldShowInstallBanner } from './installPrompt'

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let visitTracked = false

export function trackAppVisitOnce() {
  if (visitTracked) return getVisitCount()
  visitTracked = true
  return incrementVisitCount()
}

export function useInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [visits, setVisits] = useState(() => getVisitCount())
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  // refresh visits when banner decisions happen
  useEffect(() => { setVisits(getVisitCount()) }, [tick])

  const canPrompt = !!deferred
  const showBanner = useMemo(() => shouldShowInstallBanner(visits), [visits])

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    await deferred.userChoice.catch(() => null)
    setDeferred(null)
  }

  const dismiss = () => {
    dismissForDays()
    setTick((t) => t + 1)
  }

  return { showBanner, canPrompt, install, dismiss, visits }
}
