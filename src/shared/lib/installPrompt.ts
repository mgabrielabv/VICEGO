export const VISITS_KEY = 'vice-visit-count'
export const DISMISS_KEY = 'vice-install-dismiss-until'
export const DISMISS_DAYS = 14

export function getVisitCount(): number {
  const n = Number(localStorage.getItem(VISITS_KEY) || '0')
  return Number.isFinite(n) ? n : 0
}

export function incrementVisitCount(): number {
  const next = getVisitCount() + 1
  localStorage.setItem(VISITS_KEY, String(next))
  return next
}

export function isDismissed(now = Date.now()): boolean {
  const until = Number(localStorage.getItem(DISMISS_KEY) || '0')
  return Number.isFinite(until) && until > now
}

export function dismissForDays(days = DISMISS_DAYS, now = Date.now()) {
  localStorage.setItem(DISMISS_KEY, String(now + days * 24 * 60 * 60 * 1000))
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)') : null
  return mq?.matches === true || (navigator as unknown as { standalone?: boolean }).standalone === true
}

export function shouldShowInstallBanner(visitCount: number, now = Date.now()): boolean {
  return visitCount >= 2 && !isDismissed(now) && !isStandalone()
}
