
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

--Organisers database
CREATE TABLE IF NOT EXISTS organisers (
    organiser_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE CHECK(username NOT LIKE '% %'),
    password TEXT NOT NULL,
    event_manager_name TEXT NOT NULL,
    event_manager_desc TEXT NOT NULL
);

--Events database
CREATE TABLE IF NOT EXISTS events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    organiser_id  INTEGER NOT NULL, --Which organiser event belongs to
    event_manager_name TEXT NOT NULL,
    event_name TEXT NOT NULL UNIQUE,
    event_description TEXT NOT NULL,
    event_location TEXT NOT NULL,
    date_created TEXT,
    date_last_modified TEXT,
    date_published TEXT,
    date_of_event TEXT NOT NULL,
    kids_go_free BOOLEAN NOT NULL DEFAULT 0, --Organiser decides if kids go free
    free_kids_age_limit INTEGER DEFAULT NULL, --Organiser decides age of kids that go free
    is_published BOOLEAN NOT NULL DEFAULT 0, --0 is draft, 1 is published

    --Tickets
    adult_qty INTEGER NOT NULL DEFAULT 0 CHECK (adult_qty >= 0),
    adult_price REAL NOT NULL DEFAULT 0 CHECK (adult_price >= 0),
    adult_sold INTEGER NOT NULL DEFAULT 0 CHECK (adult_sold >= 0 AND adult_sold <= adult_qty),
    senior_qty INTEGER NOT NULL DEFAULT 0 CHECK (senior_qty >= 0),
    senior_price REAL NOT NULL DEFAULT 0 CHECK (senior_price >= 0),
    senior_sold INTEGER NOT NULL DEFAULT 0 CHECK (senior_sold >= 0 AND senior_sold <= senior_qty),
    child_qty INTEGER NOT NULL DEFAULT 0 CHECK (child_qty >= 0),
    child_price REAL NOT NULL DEFAULT 0 CHECK (child_price >= 0),
    child_sold INTEGER NOT NULL DEFAULT 0 CHECK (child_sold >= 0 AND child_sold <= child_qty),
    student_qty INTEGER NOT NULL DEFAULT 0 CHECK (student_qty >= 0),
    student_price REAL NOT NULL DEFAULT 0 CHECK (student_price >= 0),
    student_sold INTEGER NOT NULL DEFAULT 0 CHECK (student_sold >= 0 AND student_sold <= student_qty),
    disabled_qty INTEGER NOT NULL DEFAULT 0 CHECK (disabled_qty >= 0),
    disabled_price REAL NOT NULL DEFAULT 0 CHECK (disabled_price >= 0),
    disabled_sold INTEGER NOT NULL DEFAULT 0 CHECK (disabled_sold >= 0 AND disabled_sold <= disabled_qty),


    FOREIGN KEY (organiser_id) REFERENCES organisers(organiser_id) ON DELETE CASCADE --If organiser is deleted, delete event
);

--Attendee database
CREATE TABLE IF NOT EXISTS attendees (
    attendee_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE
);

--Bookings database
--A new booking row will appear for each user depending on ticket types booked
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
    attendee_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    adult_qty INTEGER NOT NULL DEFAULT 0 CHECK (adult_qty >= 0),
    child_qty INTEGER NOT NULL DEFAULT 0 CHECK (child_qty >= 0),
    senior_qty INTEGER NOT NULL DEFAULT 0 CHECK (senior_qty >= 0),
    student_qty INTEGER NOT NULL DEFAULT 0 CHECK (student_qty >= 0),
    disabled_qty INTEGER NOT NULL DEFAULT 0 CHECK (disabled_qty >= 0),
    FOREIGN KEY (attendee_id) REFERENCES attendees(attendee_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_event_booking ON bookings (attendee_id, event_id);
CREATE INDEX IF NOT EXISTS events_organiser_status ON events (organiser_id, is_published, date_of_event);
CREATE INDEX IF NOT EXISTS events_public_status ON events (is_published, date_of_event);
COMMIT;

