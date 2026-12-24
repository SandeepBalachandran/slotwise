import type { Event } from '../api/types'

export type Availability =
  | { kind: 'open'; seatsLeft: number; label: string }
  | { kind: 'full'; label: string }
  | { kind: 'started'; label: string }

export function availabilityOf(event: Event, now: Date = new Date()): Availability {
  if (new Date(event.starts_at) <= now) {
    return { kind: 'started', label: 'Booking closed' } // BR-6
  }

  const seatsLeft = Math.max(event.capacity - event.confirmed_count, 0)
  if (seatsLeft === 0) {
    const waiting = event.waitlist_count
    return {
      kind: 'full',
      label: waiting > 0 ? `Full · ${waiting} on waitlist` : 'Full · join the waitlist',
    }
  }

  return {
    kind: 'open',
    seatsLeft,
    label: `${event.confirmed_count} of ${event.capacity} booked`,
  }
}
