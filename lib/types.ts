// Shared TypeScript types used across the application

// Matches the columns in the `events` table
export type Event = {
  event_id: number
  organiser_id: number
  event_name: string
  event_description: string
  event_location: string
  event_manager_name: string
  date_of_event: string
  date_published: string | null
  date_created: string | null
  date_last_modified: string | null
  is_published: number
  kids_go_free: number
  free_kids_age_limit: number | null
  adult_qty: number
  adult_sold: number
  adult_price: number
  senior_qty: number
  senior_sold: number
  senior_price: number
  child_qty: number
  child_sold: number
  child_price: number
  student_qty: number
  student_sold: number
  student_price: number
  disabled_qty: number
  disabled_sold: number
  disabled_price: number
}

// Event read models use the latest organiser profile without migrating the database.
export type EventWithOrganiser = Event & { event_manager_desc: string }

// Shared response shape for server-side form actions.
export type FormState = {
  values?: Record<string, string>
  success?: string
  error?: string
  fieldErrors?: Partial<Record<string, string[]>>
}
