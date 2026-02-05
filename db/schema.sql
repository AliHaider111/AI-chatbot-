-- PostgreSQL schema for appointment chatbot
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NULL,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chat_session_id UUID REFERENCES chat_sessions(id) ON DELETE SET NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_business_id ON users(business_id);
CREATE INDEX idx_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_sessions_business_id ON chat_sessions(business_id);
CREATE INDEX idx_appts_user_id ON appointments(user_id);
CREATE INDEX idx_appts_business_id ON appointments(business_id);
CREATE INDEX idx_appts_schedule ON appointments(scheduled_date, scheduled_time);

INSERT INTO users (id, email, name, password_hash)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'jane@example.com', 'Jane Doe', 'hashed-password'),
  ('22222222-2222-2222-2222-222222222222', 'alex@example.com', 'Alex Lee', 'hashed-password');

INSERT INTO chat_sessions (id, user_id, status, metadata)
VALUES
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'active', '{"channel":"web"}');

INSERT INTO appointments (id, user_id, chat_session_id, scheduled_date, scheduled_time, timezone, reason, status)
VALUES
  (
    '44444444-4444-4444-4444-444444444444',
    '11111111-1111-1111-1111-111111111111',
    '33333333-3333-3333-3333-333333333333',
    '2026-02-10',
    '14:30:00',
    'UTC',
    'Initial consultation',
    'confirmed'
  );
