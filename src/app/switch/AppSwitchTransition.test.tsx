import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '../../shared/stores/appStore'
import { AppSwitchTransition } from './AppSwitchTransition'
import { useAppSwitch } from './useAppSwitch'

let reduced = false
vi.mock('../../shared/hooks/useReducedMotion', () => ({
  useReducedMotion: () => reduced,
}))

function Trigger() {
  const { switchTo } = useAppSwitch()
  const loc = useLocation()
  return (
    <div>
      <div data-testid="path">{loc.pathname}</div>
      <button onClick={() => switchTo({ to: 'rides' })}>to-rides</button>
      <button onClick={() => switchTo({ to: 'go' })}>to-go</button>
    </div>
  )
}

describe('AppSwitchTransition (reduced-motion)', () => {
  afterEach(() => {
    reduced = false
    vi.useRealTimers()
    useAppStore.setState({ lastRoute: { go: '/go', rides: '/rides' }, lastProduct: 'go', hapticsEnabled: false, soundEnabled: false })
  })

  it('usa crossfade corto y navega cuando prefers-reduced-motion está activo', async () => {
    reduced = true
    vi.useFakeTimers()
    render(
      <MemoryRouter initialEntries={['/go']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppSwitchTransition>
          <Routes>
            <Route path="/go" element={<Trigger />} />
            <Route path="/rides" element={<Trigger />} />
          </Routes>
        </AppSwitchTransition>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('path').textContent).toBe('/go')
    act(() => {
      screen.getByText('to-rides').click()
    })
    // reduced path: navigation happens and crossfade finishes quickly (~200ms)
    await act(async () => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId('path').textContent).toBe('/rides')
  })
})
