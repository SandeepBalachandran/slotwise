// Mirrors api-contract/openapi.yaml. Keep the two in step.

export type ProblemCode =
  | 'VALIDATION_FAILED'
  | 'START_IN_PAST'
  | 'CAPACITY_TOO_LOW'
  | 'CAPACITY_BELOW_CONFIRMED'
  | 'ALREADY_BOOKED'
  | 'EVENT_STARTED'
  | 'EVENT_NOT_STARTED'
  | 'CANCELLATION_CLOSED'
  | 'EMAIL_TAKEN'
  | 'INVALID_CREDENTIALS'
  | 'RATE_LIMITED'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'

export interface Problem {
  type?: string
  title: string
  status: number
  detail?: string
  code: ProblemCode
}

export interface User {
  id: string
  name: string
  email: string
}

export interface Event {
  id: string
  title: string
  description?: string
  location?: string
  starts_at: string
  capacity: number
  confirmed_count: number
  waitlist_count: number
  cancellation_cutoff_hours: number
  organiser: { id: string; name: string }
}

export interface EventPage {
  items: Event[]
  page: number
  page_size: number
  total: number
}

export type BookingStatus = 'confirmed' | 'waitlisted' | 'cancelled'

export interface Booking {
  id: string
  event_id: string
  status: BookingStatus
  waitlist_position?: number | null
  attended?: boolean | null
  attendee?: { name: string; email: string }
  created_at: string
}
