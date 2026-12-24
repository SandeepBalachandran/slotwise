import { describe, expect, it } from 'vitest'
import type { Event } from '../api/types'
import { availabilityOf } from './availability'

const NOW = new Date('2027-01-10T10:00:00Z')

function event(overrides: Partial<Event> = {}): Event {
  return {
    id: 'e1',
    title: 'Intro to Testing',
    starts_at: '2027-01-12T10:00:00Z',
    capacity: 20,
    confirmed_count: 5,
    waitlist_count: 0,
    cancellation_cutoff_hours: 2,
    organiser: { id: 'o1', name: 'Organiser' },
    ...overrides,
  }
}

describe('availabilityOf', () => {
  it('shows booked count when seats are free (AC-02.1)', () => {
    expect(availabilityOf(event(), NOW)).toEqual({
      kind: 'open',
      seatsLeft: 15,
      label: '5 of 20 booked',
    })
  })

  it('is open with exactly one seat left', () => {
    const result = availabilityOf(event({ confirmed_count: 19 }), NOW)
    expect(result).toMatchObject({ kind: 'open', seatsLeft: 1 })
  })

  it('is full with an empty waitlist', () => {
    const result = availabilityOf(event({ confirmed_count: 20 }), NOW)
    expect(result).toEqual({ kind: 'full', label: 'Full · join the waitlist' })
  })

  it('shows the waitlist size when full (AC-03.1)', () => {
    const result = availabilityOf(event({ confirmed_count: 20, waitlist_count: 3 }), NOW)
    expect(result.label).toBe('Full · 3 on waitlist')
  })

  it('treats over-capacity data as full, never negative seats', () => {
    const result = availabilityOf(event({ confirmed_count: 21 }), NOW)
    expect(result.kind).toBe('full')
  })

  it('is closed once the event has started (BR-6, AC-02.3)', () => {
    const result = availabilityOf(event({ starts_at: '2027-01-10T09:50:00Z' }), NOW)
    expect(result).toEqual({ kind: 'started', label: 'Booking closed' })
  })

  it('is closed at the exact start time', () => {
    const result = availabilityOf(event({ starts_at: NOW.toISOString() }), NOW)
    expect(result.kind).toBe('started')
  })
})
