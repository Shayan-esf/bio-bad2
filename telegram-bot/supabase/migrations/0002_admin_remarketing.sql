-- Admin access for the Telegram bot, and the remarketing/retargeting surface.
--
-- `athletes.is_admin` is deliberately a stored column rather than a list in the bot's environment:
-- an operator adding a second club manager should not have to redeploy, and the same row already
-- carries the phone the athlete linked with. `admin_role` distinguishes the owner (who may grant
-- admin to others from inside the bot) from a manager who may only read reports.

alter table public.athletes
  add column if not exists is_admin    boolean not null default false,
  add column if not exists admin_role  text;

-- The default owner. `+989333007274` normalizes to `09333007274` (api/password.js#normalizePhone),
-- which is the exact string the app stores, so the comparison is on the canonical form.
--
-- A trigger rather than a one-shot UPDATE: at migration time the athlete row does not exist yet —
-- it is created by the first publisher push or the first link — so an UPDATE here would match zero
-- rows and the deployment would never have an owner. The trigger promotes the row on insert and on
-- a phone change, and NEVER demotes: an operator who has deliberately revoked the owner must not
-- have it handed back by the next data sync.
create or replace function public.promote_default_owner()
returns trigger language plpgsql as $$
begin
  if new.phone = '09333007274' and coalesce(new.is_admin, false) = false then
    new.is_admin := true;
    new.admin_role := coalesce(new.admin_role, 'owner');
  end if;
  return new;
end;
$$;

drop trigger if exists athletes_default_owner on public.athletes;
create trigger athletes_default_owner before insert or update of phone on public.athletes
  for each row execute function public.promote_default_owner();

-- Rows that already exist when this migration runs.
update public.athletes
   set is_admin = true,
       admin_role = coalesce(admin_role, 'owner')
 where phone = '09333007274';

-- A partial index: the admin reads are few and always filtered on this flag.
create index if not exists athletes_admin_idx on public.athletes (is_admin) where is_admin;

-- ---------------------------------------------------------------- remarketing --------------
-- The app already stores its retargeting rules in db.json (store/seeds.js#REMARKETING_SEED) and
-- serves them at the public /api/remarketing/rules. The bot mirrors them so a send can be decided
-- and recorded here, and so the owner can switch one off from Telegram without opening the
-- dashboard.
create table if not exists public.remarketing_rules (
  rule_id        text primary key,
  enabled        boolean not null default true,   -- the app's own flag, rewritten on every poll
  bot_enabled    boolean not null default true,   -- the owner's switch in Telegram; the poll never touches it
  category       text,
  tone           text,
  trigger_hour   int,
  threshold_days int,
  title_fa       text not null default '',
  desc_fa        text not null default '',
  action_label   text,
  action_type    text,
  route          text,
  discount_code  text,
  updated_at     timestamptz not null default now()
);

-- Two flags rather than one: the poll mirrors the app's `enabled` on every run, so a single column
-- would undo the owner's switch within ten minutes. A rule sends only when both say yes, which the
-- store's query does — "off in the dashboard" and "off in Telegram" are both respected, and neither
-- silently wins over the other.

alter table public.remarketing_rules enable row level security;
revoke all on public.remarketing_rules from anon, authenticated;

-- `sent_messages` already guards against a repeat send; remarketing adds one dimension the others
-- do not have — a rule may fire at most once per athlete per local day — and ref carries both.
comment on table public.sent_messages is
  'kind=remarketing rows use ref ''<ruleId>:<localIso>'' so a rule fires at most once a day per athlete.';