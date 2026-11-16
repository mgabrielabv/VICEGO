import { describe, expect, it } from 'vitest'
import { estimateDurationMin, fareFor, haversineKm } from './fare'
import { canTransition, isTerminal, nextStatus } from './tripMachine'

describe('fare', () => {
  it('computes distance and duration and fare', () => {
    const d = haversineKm([10.64, -71.61], [10.66, -71.62])
    expect(d).toBeGreaterThan(1)
    const dur = estimateDurationMin(d)
    expect(dur).toBeGreaterThanOrEqual(5)
    const basic = fareFor('basic', d, dur)
    const comfort = fareFor('comfort', d, dur)
    expect(comfort).toBeGreaterThan(basic)
  })
})

describe('tripMachine', () => {
  it('transitions in order and blocks invalid/terminal', () => {
    expect(nextStatus('searching')).toBe('driver_assigned')
    expect(nextStatus('driver_assigned')).toBe('arriving')
    expect(nextStatus('arriving')).toBe('in_trip')
    expect(nextStatus('in_trip')).toBe('completed')
    expect(nextStatus('completed')).toBeNull()
    expect(canTransition('searching', 'cancelled')).toBe(true)
    expect(canTransition('completed', 'searching')).toBe(false)
    expect(isTerminal('completed')).toBe(true)
    expect(isTerminal('cancelled')).toBe(true)
  })
})
