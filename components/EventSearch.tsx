import Form from 'next/form'
import { Button } from './ui/Button'

type Props = { q?: string; location?: string }

export default function EventSearch({ q = '', location = '' }: Props) {
  return (
    <Form
      action="/attendee/home"
      className="event-search"
      role="search"
      aria-label="Find trading card events"
    >
      <div className="search-field">
        <label htmlFor="event-query">Event or game</label>
        <input
          id="event-query"
          name="q"
          type="search"
          placeholder="Search events"
          defaultValue={q}
          maxLength={120}
        />
      </div>
      <div className="search-field">
        <label htmlFor="event-location">Location</label>
        <input
          id="event-location"
          name="location"
          type="search"
          placeholder="Town or postcode"
          defaultValue={location}
          maxLength={120}
        />
      </div>
      <Button type="submit">Search</Button>
    </Form>
  )
}
