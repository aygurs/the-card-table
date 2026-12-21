import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { eventSchema } from '@/lib/event-validation'
import { bookEventAction } from '@/lib/booking-actions'
import { publishDraftAction, updateEventAction, deleteEventAction } from '@/lib/event-actions'
import { getDb, queryOne } from '@/lib/db'
import type { Event } from '@/lib/types'
import { eventStatus } from '@/lib/tickets'
import {
  findUpcomingEvents,
  findPublishedEvent,
  findOwnedEvent,
  findOrganiserEvents,
  searchTerm,
} from '@/lib/events'
import { updateSettingsAction } from '@/lib/settings-actions'
import { createAccountAction, loginAction } from '@/lib/auth-actions'
import { findOrganiserProfile } from '@/lib/organisers'
import bcrypt from 'bcryptjs'
import { readFormValues } from '@/lib/form-values'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({
  redirect: () => {
    throw new Error('REDIRECT')
  },
}))
const session = vi.hoisted(() => ({
  organiser_id: 1 as number | undefined,
  save: vi.fn(async () => {}),
}))
vi.mock('@/lib/session', () => ({ getSession: async () => session }))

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
let passwordHash: string

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'card-table-test-'))
  vi.stubEnv('TURSO_DATABASE_URL', '')
  vi.stubEnv('TURSO_AUTH_TOKEN', '')
  vi.stubEnv('VERCEL', '')
  vi.stubEnv('DATABASE_PATH', join(folder, 'test.db'))
  db = getDb()
  await db.executeMultiple(await readFile('db_schema.sql', 'utf8'))
  passwordHash = await bcrypt.hash('TestPass123', 10)
})

beforeEach(async () => {
  session.organiser_id = 1
  session.save.mockClear()
  await db.executeMultiple(
    'DELETE FROM bookings; DELETE FROM attendees; DELETE FROM events; DELETE FROM organisers;',
  )
  await db.execute(
    "INSERT INTO organisers (organiser_id, username, password, event_manager_name, event_manager_desc) VALUES (1,'test',?,'Test organiser','Test')",
    [passwordHash],
  )
  await db.execute(
    "INSERT INTO events (event_id,organiser_id,event_manager_name,event_name,event_description,event_location,date_of_event,is_published,adult_qty) VALUES (1,1,'Old host name','League night','Example','Milton Keynes',?,1,1)",
    [future],
  )
  await db.execute(
    "INSERT INTO events (event_id,organiser_id,event_manager_name,event_name,event_description,event_location,date_of_event,is_published,adult_qty) VALUES (2,1,'Old host name','Second event','Example','Milton Keynes',?,1,5)",
    [future],
  )
})

afterAll(async () => {
  await db?.close()
  if (folder) await rm(folder, { recursive: true, force: true })
  vi.unstubAllEnvs()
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

describe('public event search', () => {
  it('finds names, descriptions and locations case-insensitively', async () => {
    expect(
      (await findUpcomingEvents({ q: 'LEAGUE', location: 'milton' })).map((event) => event.event_name),
    ).toEqual(['League night'])
    expect(await findUpcomingEvents({ q: 'example' })).toHaveLength(2)
    expect(await findUpcomingEvents({ location: 'Oxford' })).toHaveLength(0)
    expect(await findUpcomingEvents({}, 1)).toHaveLength(1)
  })

  it('keeps drafts and past events private and treats special characters literally', async () => {
    await db.execute('UPDATE events SET is_published = 0 WHERE event_id = 1')
    await db.execute("UPDATE events SET date_of_event = '2000-01-01' WHERE event_id = 2")
    try {
      expect(await findUpcomingEvents()).toHaveLength(0)
    } finally {
      await db.execute('UPDATE events SET is_published = 1, date_of_event = ?', [future])
    }
    expect(await findUpcomingEvents({ q: '%' })).toHaveLength(0)
    expect(await findUpcomingEvents({ q: "' OR 1=1 --" })).toHaveLength(0)
    expect(searchTerm(['one', 'two'])).toBe('')
    expect(searchTerm('  cards  ')).toBe('cards')
    expect(searchTerm('a'.repeat(200))).toHaveLength(120)
  })
})

describe('booking and event integrity', () => {
  it('allows only one concurrent booking for the last ticket', async () => {
    const results = await Promise.all([
      bookEventAction(1, {}, booking('one@example.com')),
      bookEventAction(1, {}, booking('two@example.com')),
    ])
    expect(results.filter((result) => result.success)).toHaveLength(1)
    expect(results.find((result) => !result.success)?.error).toMatch(/Not enough|no longer/)
    const event = await queryOne<Event>(db, 'SELECT * FROM events WHERE event_id = 1')
    expect(event?.adult_sold).toBe(1)
    expect(eventStatus(event!).label).toBe('Sold out')
    expect(await queryOne(db, 'SELECT COUNT(*) AS count FROM bookings WHERE event_id = 1')).toEqual({
      count: 1,
    })
  })

  it('rejects duplicate bookings even with different email casing', async () => {
    expect((await bookEventAction(2, {}, booking('Mixed@Example.com'))).success).toBeTruthy()
    expect((await bookEventAction(2, {}, booking('mixed@example.com'))).error).toContain('already')
  })

  it('rejects invalid quantities and past events', async () => {
    expect(
      (await bookEventAction(2, {}, booking('three@example.com', '-1'))).fieldErrors?.adultQty,
    ).toBeTruthy()
    await db.execute("UPDATE events SET date_of_event = '2000-01-01' WHERE event_id = 2")
    expect((await bookEventAction(2, {}, booking('four@example.com'))).error).toContain('no longer')
  })

  it('prevents decreasing sold quantities even on a draft', async () => {
    expect((await bookEventAction(1, {}, booking('sold@example.com'))).success).toBeTruthy()
    await db.execute('UPDATE events SET is_published = 0 WHERE event_id = 1')
    const result = await updateEventAction(1, {}, form({ ...eventData, adultQty: '0', action: 'draft' }))
    expect(result.error).toContain('already sold')
  })

  it('rolls back sold counts if inserting the booking fails', async () => {
    expect((await bookEventAction(2, {}, booking('existing@example.com'))).success).toBeTruthy()
    await db.executeMultiple(
      "CREATE TRIGGER fail_booking BEFORE INSERT ON bookings BEGIN SELECT RAISE(ABORT, 'test failure'); END;",
    )
    try {
      const result = await bookEventAction(2, {}, booking('rollback@example.com'))
      expect(result.error).toBeTruthy()
      expect(await queryOne(db, 'SELECT adult_sold FROM events WHERE event_id = 2')).toEqual({
        adult_sold: 1,
      })
      expect(
        await queryOne(db, "SELECT attendee_id FROM attendees WHERE email = 'rollback@example.com'"),
      ).toBeUndefined()
    } finally {
      await db.executeMultiple('DROP TRIGGER fail_booking')
    }
  })
  it('enforces foreign keys and cascades event deletion to bookings', async () => {
    await expect(
      db.execute('INSERT INTO bookings (attendee_id,event_id) VALUES (99999,99999)'),
    ).rejects.toThrow()
    expect((await bookEventAction(2, {}, booking('cascade@example.com'))).success).toBeTruthy()
    await db.execute('DELETE FROM events WHERE event_id = 2')
    expect(await queryOne(db, 'SELECT COUNT(*) AS count FROM bookings WHERE event_id = 2')).toEqual({
      count: 0,
    })
  })
})

describe('dashboard draft publishing', () => {
  it('publishes an owned draft and preserves its first publication date on repeat requests', async () => {
    await db.execute('UPDATE events SET is_published = 0, date_published = ? WHERE event_id = 1', [
      '2025-01-01',
    ])
    expect(await publishDraftAction(1, {}, new FormData())).toEqual({})
    expect(await queryOne(db, 'SELECT is_published, date_published FROM events WHERE event_id = 1')).toEqual({
      is_published: 1,
      date_published: '2025-01-01',
    })
    expect(await publishDraftAction(1, {}, new FormData())).toEqual({})
  })

  it('rejects drafts with a past date or no ticket quantities', async () => {
    await db.execute("UPDATE events SET is_published = 0, date_of_event = '2000-01-01' WHERE event_id = 1")
    expect((await publishDraftAction(1, {}, new FormData())).error).toContain('future')
    await db.execute(
      'UPDATE events SET date_of_event = ? , adult_qty = 0, adult_sold = 0 WHERE event_id = 1',
      [future],
    )
    expect((await publishDraftAction(1, {}, new FormData())).error).toContain('ticket quantity')
    expect(await queryOne(db, 'SELECT is_published FROM events WHERE event_id = 1')).toEqual({
      is_published: 0,
    })
  })

  it('does not publish another organiser’s draft', async () => {
    await db.execute(
      "INSERT INTO organisers (organiser_id,username,password,event_manager_name,event_manager_desc) VALUES (2,'other','test','Other','Test')",
    )
    await db.execute('UPDATE events SET organiser_id = 2, is_published = 0, adult_qty = 1 WHERE event_id = 1')
    expect((await publishDraftAction(1, {}, new FormData())).error).toContain('permission')
    expect(await queryOne(db, 'SELECT is_published FROM events WHERE event_id = 1')).toEqual({
      is_published: 0,
    })
  })
})

describe('organiser profile and permissions', () => {
  it('uses the current organiser name and description, even for old events and drafts', async () => {
    await db.execute('UPDATE events SET is_published = 0 WHERE event_id = 2')
    expect((await findUpcomingEvents({ q: 'Old host name' })).length).toBe(0)
    expect((await findUpcomingEvents({ q: 'Test organiser' })).length).toBe(1)
    await expect(
      updateSettingsAction({}, form({ managerName: 'New host', managerDesc: 'Updated description' })),
    ).rejects.toThrow('REDIRECT')
    expect(await findOrganiserProfile(1)).toMatchObject({
      event_manager_name: 'New host',
      event_manager_desc: 'Updated description',
    })
    expect(await findPublishedEvent(1)).toMatchObject({
      event_manager_name: 'New host',
      event_manager_desc: 'Updated description',
    })
    expect(await findOwnedEvent(2, 1)).toMatchObject({ event_manager_name: 'New host' })
    expect((await findOrganiserEvents(1)).every((event) => event.event_manager_name === 'New host')).toBe(
      true,
    )
    expect((await findUpcomingEvents({ q: 'New host' })).map((event) => event.event_id)).toEqual([1])
    expect(await findUpcomingEvents({ q: 'Test organiser' })).toHaveLength(0)
    expect(await findPublishedEvent(2)).toBeUndefined()
  })

  it('rejects profile changes when signed out or the submitted values are invalid', async () => {
    expect(
      (await updateSettingsAction({}, form({ managerName: '', managerDesc: 'Valid' }))).error,
    ).toBeTruthy()
    session.organiser_id = undefined
    expect(
      (await updateSettingsAction({}, form({ managerName: 'New', managerDesc: 'Valid' }))).error,
    ).toMatch(/log in/)
    expect(await findOrganiserProfile(1)).toMatchObject({ event_manager_name: 'Test organiser' })
  })

  it('does not allow another organiser to read, edit or delete an owned event', async () => {
    await db.execute(
      "INSERT INTO organisers (organiser_id,username,password,event_manager_name,event_manager_desc) VALUES (2,'other','test','Other','Test')",
    )
    session.organiser_id = 2
    expect(await findOwnedEvent(1, 2)).toBeUndefined()
    expect((await updateEventAction(1, {}, form(eventData))).error).toContain('permission')
    expect((await deleteEventAction(1, {}, new FormData())).error).toContain('permission')
    expect(await findOwnedEvent(1, 1)).toBeDefined()
  })

  it('deletes owned events and their bookings', async () => {
    expect((await bookEventAction(1, {}, booking('delete@example.com'))).success).toBeTruthy()
    await expect(deleteEventAction(1, {}, new FormData())).rejects.toThrow('REDIRECT')
    expect(await findPublishedEvent(1)).toBeUndefined()
    expect(await queryOne(db, 'SELECT COUNT(*) AS count FROM bookings WHERE event_id = 1')).toEqual({
      count: 0,
    })
  })
})

describe('account actions', () => {
  it('rejects invalid credentials without returning a password or saving a session', async () => {
    session.organiser_id = undefined
    for (const username of ['test', 'unknown']) {
      const result = await loginAction({}, form({ username, password: 'incorrect' }))
      expect(result).toEqual({ error: 'Invalid username or password.', values: { username } })
    }
    expect(session.save).not.toHaveBeenCalled()
    expect(session.organiser_id).toBeUndefined()
  })

  it('logs in with valid credentials and stores the organiser ID', async () => {
    session.organiser_id = undefined
    await expect(loginAction({}, form({ username: 'test', password: 'TestPass123' }))).rejects.toThrow(
      'REDIRECT',
    )
    expect(session.organiser_id).toBe(1)
    expect(session.save).toHaveBeenCalledOnce()
  })

  it('validates registration and never sends the password back in form state', async () => {
    const result = await createAccountAction(
      {},
      form({ username: 'new', password: 'bad', eventName: 'New host', eventDesc: 'Description' }),
    )
    expect(result.fieldErrors?.password).toBeDefined()
    expect(result.values?.password).toBeUndefined()
    expect(
      await queryOne(db, 'SELECT organiser_id FROM organisers WHERE username = ?', ['new']),
    ).toBeUndefined()
  })
})

it('extracts text form values, excluding framework metadata and files', () => {
  const data = form({ name: 'Event', $ACTION_ID_test: 'private metadata' })
  data.set('file', new File(['content'], 'example.txt'))
  expect(readFormValues(data)).toEqual({ name: 'Event' })
})
