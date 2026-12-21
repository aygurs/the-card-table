'use client'

import { useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from './ui/Button'

type Props = { q?: string; location?: string }

export default function EventSearch({ q = '', location = '' }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const params = new URLSearchParams({
      q: String(data.get('q') ?? ''),
      location: String(data.get('location') ?? ''),
    })
    startTransition(() => router.push(`/attendee/home?${params}`))
  }

  return (
    <form
      action="/attendee/home"
      method="get"
      onSubmit={search}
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
      <Button type="submit" pending={pending}>
        Search
      </Button>
    </form>
  )
}
