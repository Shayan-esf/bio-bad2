-- Delband Care Telegram bot — initial schema.
--
-- Every table is written and read with the service-role key only. RLS is enabled on all of them
-- and NO policy is defined: service_role bypasses RLS, and with no policy nothing else (anon, a
-- signed-in authenticated user, or a leaked publishable key) can read a single row. That is the
-- whole security model for the data layer, and it is deliberate rather than an omission.
--
-- Shapes mirror what the app already stores, so the publisher in api/modules/telegram-sync/ has
-- nothing to invent:
--   phone        — api/password.js normalizePhone's canonical 09xxxxxxxxx
--   membership   — the summary derived from frontend/src/domains/membership/lib/membership-model.js
--   today's plan — api/queue.js effectiveRoutineId's answer, resolved by the publisher

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- athletes -------------------
-- One row per athlete the app knows. Created when the athlete first shares their phone with the
-- bot, then kept up to date by the publisher. `uid` is the app's own user id.
create table if not exists public.athletes (
  uid                text primary key,
  phone              text not null unique,
  name               text not null default '',
  gym_id             text,
  gym_name           text,
  coach_name         text,
  telegram_chat_id   bigint unique,
  linked_at          timestamptz,
  unlinked_at        timestamptz,
  opted_in           boolean not null default true,
  reminder_workout   boolean not null default true,
  reminder_class     boolean not null default true,
  reminder_expiry    boolean not null default true,
  reminder_time      time    not null default '07:00',
  tz                 text    not null default 'Asia/Tehran',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists athletes_chat_idx on public.athletes (telegram_chat_id)
  where telegram_chat_id is not null;

-- ---------------------------------------------------------------- snapshot -------------------
-- The publisher's answer for one athlete, replaced wholesale on every push. One row per athlete:
-- a history of snapshots would grow without ever being read, and the bot only ever wants "now".
create table if not exists public.athlete_snapshot (
  uid                 text primary key references public.athletes(uid) on delete cascade,
  today_iso           date,
  today_routine_id    text,
  today_routine_name  text,
  today_routine_emoji text,
  today_is_rest       boolean not null default false,
  week_ahead          jsonb not null default '[]'::jsonb,
  membership          jsonb,
  updated_at          timestamptz not null default now()
);

create index if not exists snapshot_updated_idx on public.athlete_snapshot (updated_at);

-- ---------------------------------------------------------------- classes --------------------
-- Mirror of db.gyms[].classes[]. `schedule` holds concrete ISO dates, resolved by the publisher
-- from the gym's daysIdx (0 = Saturday) — the bot never has to know that convention.
create table if not exists public.classes (
  id            text primary key,
  gym_id        text not null,
  title         text not null,
  coach_name    text,
  room          text,
  start_hhmm    text not null,
  schedule      jsonb not null default '[]'::jsonb,
  status        text not null default 'active',
  updated_at    timestamptz not null default now()
);

create index if not exists classes_gym_idx on public.classes (gym_id);

-- ---------------------------------------------------------------- announcements ---------------
-- Mirror of the app's public GET /api/announcements. `source_id` is the app's own announcement id,
-- so a repeated poll upserts instead of duplicating, and `broadcast_at` is what makes the fan-out
-- happen exactly once.
create table if not exists public.announcements (
  source_id       text primary key,
  title           text not null,
  body            text not null,
  category        text,
  priority        text,
  target_audience text,
  cta_text        text,
  cta_url         text,
  expires_at      timestamptz,
  published_at    timestamptz not null default now(),
  broadcast_at    timestamptz,
  created_at      timestamptz not null default now()
);

create index if not exists announcements_pending_idx on public.announcements (broadcast_at)
  where broadcast_at is null;

-- ---------------------------------------------------------------- ledger ----------------------
-- One row per message actually sent. The unique key is the idempotency guarantee: a cron that runs
-- twice, or two schedulers firing at once, both try to insert and only one succeeds.
create table if not exists public.sent_messages (
  id       bigserial primary key,
  chat_id  bigint not null,
  kind     text   not null,
  ref      text   not null,
  sent_at  timestamptz not null default now(),
  unique (chat_id, kind, ref)
);

create index if not exists sent_messages_sent_idx on public.sent_messages (sent_at);

-- Telegram retries a webhook it did not get a 2xx for, with the same update_id.
create table if not exists public.processed_updates (
  update_id bigint primary key,
  seen_at   timestamptz not null default now()
);

create index if not exists processed_updates_seen_idx on public.processed_updates (seen_at);

-- ---------------------------------------------------------------- RLS -------------------------
alter table public.athletes          enable row level security;
alter table public.athlete_snapshot  enable row level security;
alter table public.classes           enable row level security;
alter table public.announcements     enable row level security;
alter table public.sent_messages     enable row level security;
alter table public.processed_updates enable row level security;

-- No `create policy` statements on purpose. See the note at the top of this file: the absence of a
-- policy is the access rule, and every table here is touched only by the service role.
revoke all on public.athletes, public.athlete_snapshot, public.classes,
  public.announcements, public.sent_messages, public.processed_updates
  from anon, authenticated;

-- ---------------------------------------------------------------- updated_at -----------------
-- `updated_at` moves on every write, from the database rather than from whichever process wrote —
-- the publisher runs in the app's clock and the bot in Vercel's, and "is this snapshot stale" is a
-- question neither should answer with its own idea of now.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists athletes_touch on public.athletes;
create trigger athletes_touch before update on public.athletes
  for each row execute function public.touch_updated_at();

drop trigger if exists snapshot_touch on public.athlete_snapshot;
create trigger snapshot_touch before update on public.athlete_snapshot
  for each row execute function public.touch_updated_at();