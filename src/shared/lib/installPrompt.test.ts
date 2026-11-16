import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DISMISS_KEY,
  VISITS_KEY,
  dismissForDays,
  getVisitCount,
  incrementVisitCount,
  isDismissed,
  shouldShowInstallBanner,
} from './installPrompt'

describe('install prompt logic', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })))
  })

  it('increments and reads visit count', () => {
    expect(getVisitCount()).toBe(0)
    expect(incrementVisitCount()).toBe(1)
    expect(incrementVisitCount()).toBe(2)
    expect(getVisitCount()).toBe(2)
    expect(localStorage.getItem(VISITS_KEY)).toBe('2')
  })

  it('dismisses for 14 days and respects dismissal window', () => {
    const now = 1_000_000
    dismissForDays(14, now)
    expect(isDismissed(now + 1000)).toBe(true)
    expect(isDismissed(now + 14 * 24 * 60 * 60 * 1000 + 1)).toBe(false)
    expect(Number(localStorage.getItem(DISMISS_KEY))).toBe(now + 14 * 24 * 60 * 60 * 1000)
  })

  it('shows banner only on second+ visit when not dismissed/standalone', () => {
    const now = 1_000_000
    expect(shouldShowInstallBanner(1, now)).toBe(false)
    expect(shouldShowInstallBanner(2, now)).toBe(true)
    dismissForDays(14, now)
    expect(shouldShowInstallBanner(2, now)).toBe(false)
  })
})
