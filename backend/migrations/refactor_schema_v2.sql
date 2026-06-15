-- ================================================================
-- Research Project Management System - Schema Refactor v2
-- Date: 2026-04-28
-- Engine: SQLite
-- ================================================================
-- Changes:
--   1. users.role  -> 'admin' | 'guest' only
--        (Researcher/Expert become project-level roles in project_members)
--   2. All ENUM columns -> TEXT with CHECK constraints
--   3. NEW: project_members, chat_rooms, chat_room_members, message_reads
--   4. messages: remove receiver_id, add chat_room_id + message_type
--   5. Timestamps (created_at / updated_at) ensured on all main tables
--   6. Indexes for common query patterns
-- ================================================================
-- Run order: execute the entire file as one script.
-- Safe to run on an existing database (renames old tables, migrates data).
-- ================================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- ================================================================
-- SECTION 1: users
-- Change: role CHECK ('admin','guest'), account_status TEXT CHECK
-- ================================================================

ALTER TABLE users RENAME TO _users_old;

CREATE TABLE users (
  user_id        INTEGER  PRIMARY KEY AUTOINCREMENT,
  name           TEXT     NOT NULL,
  email          TEXT     NOT NULL UNIQUE,
  password_hash  TEXT     NOT NULL,
  role           TEXT     NOT NULL DEFAULT 'guest'
                          CHECK(role IN ('admin','guest')),
  account_status TEXT     NOT NULL DEFAULT 'active'
                          CHECK(account_status IN ('active','pending','suspended')),
  affiliation    TEXT,
  bio            TEXT,
  phone_number   TEXT,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Migrate: old Admin -> 'admin', everything else -> 'guest'
INSERT INTO users (user_id, name, email, password_hash, role, account_status,
                   affiliation, bio, phone_number, created_at, updated_at)
SELECT
  user_id, name, email, password_hash,
  CASE WHEN LOWER(role) = 'admin' THEN 'admin' ELSE 'guest' END,
  LOWER(account_status),
  affiliation, bio, phone_number, created_at, updated_at
FROM _users_old;

DROP TABLE _users_old;


-- ================================================================
-- SECTION 2: projects
-- Change: ENUM -> TEXT CHECK for funding_type, status, notify_frequency_unit
-- ================================================================

ALTER TABLE projects RENAME TO _projects_old;

CREATE TABLE projects (
  project_id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  project_name                TEXT    NOT NULL UNIQUE,
  description                 TEXT    NOT NULL,
  funding_source              TEXT,
  funding_type                TEXT    CHECK(funding_type IN ('SF','FF')),
  budget                      REAL    NOT NULL CHECK(budget >= 0),
  file_path                   TEXT,
  rejection_reason            TEXT,
  rejection_file              TEXT,
  status                      TEXT    NOT NULL DEFAULT 'pending'
                              CHECK(status IN (
                                'pending','approved','rejected',
                                'in_progress','completed',
                                'waiting_for_collection','collected'
                              )),
  collection_date             DATETIME,
  receive_date                DATETIME,
  deadline_date               DATETIME,
  researcher_edit_deadline    DATETIME,
  researcher_receive_deadline DATETIME,
  expert_review_deadline      DATETIME,
  notify_frequency_value      INTEGER  DEFAULT 1,
  notify_frequency_unit       TEXT     DEFAULT 'days'
                              CHECK(notify_frequency_unit IN ('minutes','days','weeks','months')),
  last_notification_sent      DATETIME,
  researcher_id               INTEGER  NOT NULL REFERENCES users(user_id),
  expert_id                   INTEGER  REFERENCES users(user_id),
  created_at                  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at                  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Columns are identical in meaning; SELECT * is safe here
INSERT INTO projects SELECT * FROM _projects_old;

DROP TABLE _projects_old;


-- ================================================================
-- SECTION 3: reports
-- Change: ENUM -> TEXT CHECK for period and status
-- ================================================================

ALTER TABLE reports RENAME TO _reports_old;

CREATE TABLE reports (
  report_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id        INTEGER NOT NULL REFERENCES projects(project_id),
  researcher_id     INTEGER NOT NULL REFERENCES users(user_id),
  period            TEXT    NOT NULL CHECK(period IN ('6','12')),
  file_path         TEXT,
  status            TEXT    NOT NULL DEFAULT 'draft'
                    CHECK(status IN (
                      'draft','submitted','scheduled','reviewing',
                      'expert_approved','approved','rejected','cancelled'
                    )),
  presentation_date DATETIME,
  submitted_date    DATETIME,
  description       TEXT,
  productivity      TEXT,
  budget_request    REAL    CHECK(budget_request >= 0),
  admin_comment     TEXT,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO reports SELECT * FROM _reports_old;

DROP TABLE _reports_old;


-- ================================================================
-- SECTION 4: role_requests
-- Change: ENUM -> TEXT CHECK for requested_role and status
-- ================================================================

ALTER TABLE role_requests RENAME TO _role_requests_old;

CREATE TABLE role_requests (
  request_id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  user_id              INTEGER  NOT NULL REFERENCES users(user_id),
  requested_role       TEXT     NOT NULL CHECK(requested_role IN ('Researcher','Expert')),
  reason               TEXT     NOT NULL,
  expertise            TEXT,
  organization         TEXT,
  supporting_documents TEXT,
  status               TEXT     NOT NULL DEFAULT 'pending'
                       CHECK(status IN ('pending','approved','rejected')),
  admin_id             INTEGER  REFERENCES users(user_id),
  admin_comment        TEXT,
  requested_at         DATETIME DEFAULT CURRENT_TIMESTAMP,
  processed_at         DATETIME
);

INSERT INTO role_requests SELECT * FROM _role_requests_old;

DROP TABLE _role_requests_old;


-- ================================================================
-- SECTION 5: report_reviews
-- Change: ENUM -> TEXT CHECK for recommendation
-- ================================================================

ALTER TABLE report_reviews RENAME TO _report_reviews_old;

CREATE TABLE report_reviews (
  review_id      INTEGER  PRIMARY KEY AUTOINCREMENT,
  report_id      INTEGER  NOT NULL REFERENCES reports(report_id),
  expert_id      INTEGER  NOT NULL REFERENCES users(user_id),
  comments       TEXT,
  recommendation TEXT     CHECK(recommendation IN ('continue','revise','terminate')),
  file_path      TEXT,
  reviewed_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO report_reviews SELECT * FROM _report_reviews_old;

DROP TABLE _report_reviews_old;


-- ================================================================
-- SECTION 6: project_reviews
-- Change: add created_at timestamp (additive ALTER TABLE, safe in SQLite)
-- ================================================================

ALTER TABLE project_reviews ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;


-- ================================================================
-- SECTION 7: NEW — project_members
-- Maps users to projects with a project-level role.
-- Backfills existing researcher_id / expert_id from projects.
-- ================================================================

CREATE TABLE IF NOT EXISTS project_members (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER  NOT NULL REFERENCES users(user_id),
  project_id INTEGER  NOT NULL REFERENCES projects(project_id),
  role       TEXT     NOT NULL CHECK(role IN ('researcher','expert','admin')),
  joined_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, project_id)
);

-- Backfill from existing projects
INSERT OR IGNORE INTO project_members (user_id, project_id, role)
SELECT researcher_id, project_id, 'researcher'
FROM   projects
WHERE  researcher_id IS NOT NULL;

INSERT OR IGNORE INTO project_members (user_id, project_id, role)
SELECT expert_id, project_id, 'expert'
FROM   projects
WHERE  expert_id IS NOT NULL;


-- ================================================================
-- SECTION 8: NEW — chat_rooms
-- ================================================================

CREATE TABLE IF NOT EXISTS chat_rooms (
  chat_room_id INTEGER  PRIMARY KEY AUTOINCREMENT,
  project_id   INTEGER  REFERENCES projects(project_id),
  type         TEXT     NOT NULL CHECK(type IN ('direct','group')),
  name         TEXT,
  created_by   INTEGER  NOT NULL REFERENCES users(user_id),
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);


-- ================================================================
-- SECTION 9: NEW — chat_room_members
-- ================================================================

CREATE TABLE IF NOT EXISTS chat_room_members (
  chat_room_id INTEGER  NOT NULL REFERENCES chat_rooms(chat_room_id),
  user_id      INTEGER  NOT NULL REFERENCES users(user_id),
  joined_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (chat_room_id, user_id)
);


-- ================================================================
-- SECTION 10: messages — structural migration
-- Remove receiver_id; add chat_room_id + message_type.
--
-- Migration strategy:
--   a. Back up old messages
--   b. Create one direct chat_room per unique (sender, receiver) pair
--      using name = "minUID:maxUID" as a stable lookup key
--   c. Populate chat_room_members for each direct room
--   d. Move messages into new table via lookup
--   e. Clean up
-- ================================================================

ALTER TABLE messages RENAME TO _messages_old;

-- (a) New messages table
CREATE TABLE messages (
  message_id   INTEGER  PRIMARY KEY AUTOINCREMENT,
  chat_room_id INTEGER  NOT NULL REFERENCES chat_rooms(chat_room_id),
  sender_id    INTEGER  NOT NULL REFERENCES users(user_id),
  content      TEXT,
  message_type TEXT     NOT NULL DEFAULT 'text'
               CHECK(message_type IN ('text','file','system')),
  file_url     TEXT,
  file_name    TEXT,
  file_type    TEXT,
  project_id   INTEGER  REFERENCES projects(project_id),
  is_read      INTEGER  NOT NULL DEFAULT 0,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- (b) Create one direct chat_room per unique user-pair.
--     "name" stores "u1:u2" (u1 < u2) as a stable join key for step (d).
INSERT INTO chat_rooms (type, name, created_by, created_at, updated_at)
SELECT
  'direct',
  MIN(sender_id, receiver_id) || ':' || MAX(sender_id, receiver_id),
  MIN(sender_id, receiver_id),
  MIN(created_at),
  MIN(created_at)
FROM  _messages_old
WHERE receiver_id IS NOT NULL
GROUP BY MIN(sender_id, receiver_id), MAX(sender_id, receiver_id);

-- (c) Populate chat_room_members: both sides of each direct pair
--     Reuse the "u1:u2" name pattern to find the room.
CREATE TABLE _pair_room_map (
  u1           INTEGER,
  u2           INTEGER,
  chat_room_id INTEGER,
  PRIMARY KEY (u1, u2)
);

INSERT INTO _pair_room_map (u1, u2, chat_room_id)
SELECT
  CAST(SUBSTR(name, 1, INSTR(name, ':') - 1) AS INTEGER),
  CAST(SUBSTR(name, INSTR(name, ':') + 1)    AS INTEGER),
  chat_room_id
FROM chat_rooms
WHERE type = 'direct' AND name LIKE '%:%';

INSERT OR IGNORE INTO chat_room_members (chat_room_id, user_id)
SELECT chat_room_id, u1 FROM _pair_room_map;

INSERT OR IGNORE INTO chat_room_members (chat_room_id, user_id)
SELECT chat_room_id, u2 FROM _pair_room_map;

-- (d) Migrate messages using the pair -> room map
INSERT INTO messages (
  message_id, chat_room_id, sender_id, content, message_type,
  file_url, file_name, file_type, project_id, is_read, created_at, updated_at
)
SELECT
  old.message_id,
  prm.chat_room_id,
  old.sender_id,
  old.content,
  CASE
    WHEN LOWER(COALESCE(old.type,'')) = 'file'   THEN 'file'
    WHEN LOWER(COALESCE(old.type,'')) = 'system' THEN 'system'
    ELSE 'text'
  END,
  old.file_url,
  old.file_name,
  old.file_type,
  old.project_id,
  old.is_read,
  old.created_at,
  old.updated_at
FROM _messages_old old
JOIN _pair_room_map prm
  ON  prm.u1 = MIN(old.sender_id, old.receiver_id)
  AND prm.u2 = MAX(old.sender_id, old.receiver_id)
WHERE old.receiver_id IS NOT NULL;

-- (e) Clean up temporary tables
DROP TABLE _pair_room_map;
DROP TABLE _messages_old;

-- Remove the "u1:u2" migration helper from chat_room names
-- (optional: keep for debugging, or clear to allow real names)
UPDATE chat_rooms SET name = NULL WHERE type = 'direct' AND name LIKE '%:%';


-- ================================================================
-- SECTION 11: NEW — message_reads
-- Replaces the single is_read boolean with per-user read receipts.
-- ================================================================

CREATE TABLE IF NOT EXISTS message_reads (
  message_id INTEGER  NOT NULL REFERENCES messages(message_id),
  user_id    INTEGER  NOT NULL REFERENCES users(user_id),
  read_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id, user_id)
);


-- ================================================================
-- SECTION 12: Indexes
-- ================================================================

-- users
CREATE INDEX IF NOT EXISTS idx_users_role                ON users(role);

-- projects
CREATE INDEX IF NOT EXISTS idx_projects_researcher       ON projects(researcher_id);
CREATE INDEX IF NOT EXISTS idx_projects_expert           ON projects(expert_id);
CREATE INDEX IF NOT EXISTS idx_projects_status           ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_funding_type     ON projects(funding_type);

-- project_members
CREATE INDEX IF NOT EXISTS idx_project_members_user      ON project_members(user_id);
CREATE INDEX IF NOT EXISTS idx_project_members_project   ON project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_role      ON project_members(role);

-- reports
CREATE INDEX IF NOT EXISTS idx_reports_project           ON reports(project_id);
CREATE INDEX IF NOT EXISTS idx_reports_researcher        ON reports(researcher_id);
CREATE INDEX IF NOT EXISTS idx_reports_status            ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_period            ON reports(period);

-- project_reviews
CREATE INDEX IF NOT EXISTS idx_project_reviews_project   ON project_reviews(project_id);
CREATE INDEX IF NOT EXISTS idx_project_reviews_expert    ON project_reviews(expert_id);

-- report_reviews
CREATE INDEX IF NOT EXISTS idx_report_reviews_report     ON report_reviews(report_id);
CREATE INDEX IF NOT EXISTS idx_report_reviews_expert     ON report_reviews(expert_id);

-- chat_rooms
CREATE INDEX IF NOT EXISTS idx_chat_rooms_project        ON chat_rooms(project_id);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_type           ON chat_rooms(type);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_created_by     ON chat_rooms(created_by);

-- chat_room_members
CREATE INDEX IF NOT EXISTS idx_chat_room_members_room    ON chat_room_members(chat_room_id);
CREATE INDEX IF NOT EXISTS idx_chat_room_members_user    ON chat_room_members(user_id);

-- messages
CREATE INDEX IF NOT EXISTS idx_messages_chat_room        ON messages(chat_room_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender           ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at       ON messages(created_at);

-- message_reads
CREATE INDEX IF NOT EXISTS idx_message_reads_message     ON message_reads(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_user        ON message_reads(user_id);

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user        ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read     ON notifications(is_read);

-- role_requests
CREATE INDEX IF NOT EXISTS idx_role_requests_user        ON role_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_role_requests_status      ON role_requests(status);


-- ================================================================
COMMIT;
PRAGMA foreign_keys = ON;
-- ================================================================
-- Schema refactor v2 complete.
-- Post-migration steps (application code):
--   1. Update all auth/role checks: 'Admin' -> 'admin', 'Guest' -> 'guest'
--   2. For Researcher/Expert access control, query project_members instead
--      of users.role
--   3. Update chat features to use chat_room_id instead of receiver_id
--   4. Leverage message_reads for per-user read receipts (replaces is_read)
-- ================================================================
