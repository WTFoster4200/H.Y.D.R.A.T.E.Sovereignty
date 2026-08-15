-- ============================================================
-- HYDRATE Sovereignty — Account System Schema
-- Run this once in Supabase: Dashboard → SQL Editor → New query
-- Paste this whole file, click "Run".
-- ============================================================

-- 1) PROFILES -----------------------------------------------
-- One row per person, auto-created when they sign up.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  has_pond_access boolean not null default false,
  has_srw_access boolean not null default false,
  pond_trial_start timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A person can see their own profile, nobody else's.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- A person can update their own profile row (needed for the row to
-- be touchable at all), but see the column-level lock below —
-- entitlement fields are excluded from what they're allowed to write.
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Column-level lock: authenticated users may update these columns only.
-- has_pond_access, has_srw_access, and stripe_customer_id are deliberately
-- left out — only the service_role key (used by a trusted server function,
-- never the browser) can change those.
revoke update on public.profiles from authenticated;
grant update (email, pond_trial_start) on public.profiles to authenticated;

-- Auto-create a profile row the moment someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) DAILY SESSIONS -------------------------------------------
-- One row per person per day. Replaces the old localStorage history.
create table if not exists public.daily_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_date date not null,
  day_num int not null,
  words jsonb not null default '[]',
  bangers jsonb not null default '[]',
  skipped jsonb not null default '[]',
  reshuffles int not null default 0,
  duration_seconds int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, session_date)
);

alter table public.daily_sessions enable row level security;

-- A person can see only their own session history.
create policy "sessions_select_own"
  on public.daily_sessions for select
  to authenticated
  using (auth.uid() = user_id);

-- A person can log a new day for themselves.
create policy "sessions_insert_own"
  on public.daily_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- A person can only edit TODAY's entry — history stays immutable,
-- consistent with "no retroactively rewriting your own record."
create policy "sessions_update_today_only"
  on public.daily_sessions for update
  to authenticated
  using (auth.uid() = user_id and session_date = current_date)
  with check (auth.uid() = user_id and session_date = current_date);

-- ============================================================
-- Done. After running this, go to Authentication → Providers
-- and make sure "Email" is enabled (it is by default).
-- ============================================================
