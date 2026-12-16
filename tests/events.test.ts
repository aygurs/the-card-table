import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { eventSchema } from '@/lib/event-validation'
import { bookEventAction } from '@/lib/booking-actions'
import { updateEventAction } from '@/lib/event-actions'
import { getDb } from '@/lib/db'
import type { Event } from '@/lib/types'
import { eventStatus } from '@/lib/tickets'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({
  redirect: () => {
    throw new Error('REDIRECT')
  },
}))
vi.mock('@/lib/session', () => ({ getSession: async () => ({ organiser_id: 1 }) }))

const future = '2099-01-01'
const eventData = {
  name: 'League night',
  description: 'Example',
  location: 'Milton Keynes',
  date: future,
  adultQty: '1',
  adultPrice: '5',
  seniorQty: '0',
  seniorPrice: '0',
  childQty: '0',
  childPrice: '0',
  studentQty: '0',
  studentPrice: '0',
  disabledQty: '0',
  disabledPrice: '0',
  kidsFree: 'N',
  action: 'publish',
}
const form = (values: Record<string, string>) => {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}
const booking = (email: string, quantity = '1') =>
  form({
    name: 'Test attendee',
    email,
    adultQty: quantity,
    seniorQty: '0',
    childQty: '0',
    studentQty: '0',
    disabledQty: '0',
  })

let folder: string
let db: Awaited<ReturnType<typeof getDb>>

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'card-table-test-'))
  process.env.DATABASE_PATH = join(folder, 'test.db')
  db = await getDb()
  await db.exec(await readFile('db_schema.sql', 'utf8'))
  await db.run(
    "INSERT INTO organisers (username, password, event_manager_name, event_manager_desc) VALUES ('test','not-a-real-password','Test organiser','Test')",
  )
  await db.run(
    "INSERT INTO events (organiser_id,event_manager_name,event_name,event_description,event_location,date_of_event,is_published,adult_qty) VALUES (1,'Test','League night','Example','Milton Keynes',?,1,1)",
    [future],
  )
  await db.run(
    "INSERT INTO events (organiser_id,event_manager_name,event_name,event_description,event_location,date_of_event,is_published,adult_qty) VALUES (1,'Test','Second event','Example','Milton Keynes',?,1,5)",
    [future],
  )
})

afterAll(async () => {
  await db?.close()
  if (folder) await rm(folder, { recursive: true, force: true })
  delete process.env.DATABASE_PATH
})

describe('event validation', () => {
  it('accepts a valid future event', () => expect(eventSchema.safeParse(eventData).success).toBe(true))
  it.each([
    { adultQty: '-1' },
    { adultQty: '0.5' },
    { adultPrice: '-5' },
    { adultPrice: '5.123' },
    { date: 'invalid' },
    { date: '2000-01-01' },
    { name: '   ' },
    { adultQty: '0' },
    { kidsFree: 'Y', freeAge: '99' },
  ])('rejects invalid values %j', (changes) => {
    expect(eventSchema.safeParse({ ...eventData, ...changes }).success).toBe(false)
  })
})

describe('booking and event integrity', () => {
  it('allows only one concurrent booking for the last ticket', async () => {
    const results = await Promise.all([
      bookEventAction(1, {}, booking('one@example.com')),
      bookEventAction(1, {}, booking('two@example.com')),
    ])
    expect(results.filter((result) => result.success)).toHaveLength(1)
    const event = await db.get<Event>('SELECT * FROM events WHERE event_id = 1')
    expect(event?.adult_sold).toBe(1)
    expect(eventStatus(event!).label).toBe('Sold out')
    expect(await db.get('SELECT COUNT(*) AS count FROM bookings WHERE event_id = 1')).toEqual({ count: 1 })
  })

  it('rejects duplicate bookings even with different email casing', async () => {
    expect((await bookEventAction(2, {}, booking('Mixed@Example.com'))).success).toBeTruthy()
    expect((await bookEventAction(2, {}, booking('mixed@example.com'))).error).toContain('already')
  })

  it('rejects invalid quantities and past events', async () => {
    expect(
      (await bookEventAction(2, {}, booking('three@example.com', '-1'))).fieldErrors?.adultQty,
    ).toBeTruthy()
    await db.run("UPDATE events SET date_of_event = '2000-01-01' WHERE event_id = 2")
    expect((await bookEventAction(2, {}, booking('four@example.com'))).error).toContain('no longer')
  })

  it('prevents decreasing sold quantities even on a draft', async () => {
    await db.run('UPDATE events SET is_published = 0 WHERE event_id = 1')
    const result = await updateEventAction(1, {}, form({ ...eventData, adultQty: '0', action: 'draft' }))
    expect(result.error).toContain('already sold')
  })

  it('rolls back sold counts if inserting the booking fails', async () => {
    await db.run('UPDATE events SET date_of_event = ? WHERE event_id = 2', [future])
    await db.exec(
      "CREATE TRIGGER fail_booking BEFORE INSERT ON bookings BEGIN SELECT RAISE(ABORT, 'test failure'); END;",
    )
    try {
      const result = await bookEventAction(2, {}, booking('rollback@example.com'))
      expect(result.error).toBeTruthy()
      expect(await db.get('SELECT adult_sold FROM events WHERE event_id = 2')).toEqual({ adult_sold: 1 })
      expect(
        await db.get("SELECT attendee_id FROM attendees WHERE email = 'rollback@example.com'"),
      ).toBeUndefined()
    } finally {
      await db.exec('DROP TRIGGER fail_booking')
    }
  })
})
