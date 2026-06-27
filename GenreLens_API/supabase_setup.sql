-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- to set up the users table used by /auth/register and /auth/login.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  full_name text,
  created_at timestamptz default now()
);

-- Speeds up the email lookup done on every login/register call.
create index if not exists idx_users_email on users (email);

-- Row Level Security: ON by default for safety. Since our FastAPI backend
-- uses the service_role key (which bypasses RLS), the API will still work
-- even with RLS enabled. This just blocks any other client (e.g. anon key,
-- frontend JS) from reading/writing this table directly.
alter table users enable row level security;
