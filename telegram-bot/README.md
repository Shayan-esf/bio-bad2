# Delband Care Telegram bot

Athlete-facing Telegram bot for the gym app at `https://bio.delbandcare.com:9443/`. It answers
"what is my workout today", "when does my membership end", "do I have class tonight", and relays
the club's announcements. It reports; it does not collect.

Standalone on purpose: its own `package.json`, its own deploy, its own database. It shares exactly
one thing with the app — a secret — and never reads the app's files or holds a session cookie.

---

## How it fits together

```
┌──────────────────────────┐          ┌─────────────────────────────┐
│  The app (self-hosted)   │          │  This project (Vercel)      │
│  bio.delbandcare.com     │  POST    │                             │
│  modules/telegram-sync   │ ───────► │  /api/ingest    ← the app   │
│  (publisher, debounced)  │  signed  │  /api/webhook   ← Telegram  │
└──────────────────────────┘          │  /api/cron/*    ← scheduler  │
                                      └───────────┬─────────────────┘
              ▲                                   │ read/write
              │ public GET /api/announcements     ▼
              └─────────────────────────────  ┌────────────┐
                     (announcements cron)     │  Supabase  │
                                              └────────────┘
```

The app never calls Telegram. This project never calls the app except to read its public
announcements. Both directions go through Supabase.

---

## Setup

### 1. Supabase

```bash
# A project of its own — not the app's database, which is JSON files on the app's own disk.
supabase link --project-ref <ref>
supabase db push                      # applies supabase/migrations/0001_init.sql
```

Copy the project URL and the **service role** key. The service role bypasses RLS; it lives in
Vercel's environment and nowhere else. Every table has RLS enabled with **no policy**, which is what
makes the service key the only way in.

### 2. Telegram

1. Message [@BotFather](https://t.me/BotFather): `/newbot`, note the token.
2. Generate a webhook secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

### 3. Vercel

```bash
vercel link
vercel env add TELEGRAM_BOT_TOKEN production
vercel env add TELEGRAM_WEBHOOK_SECRET production
vercel env add SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add CRON_SECRET production
vercel env add APP_SYNC_SECRET production     # must equal TELEGRAM_SYNC_SECRET in the app
vercel env add APP_URL production             # https://bio.delbandcare.com:9443/
vercel deploy --prod
```

### 4. Point Telegram at the deployment

```bash
npm run set:webhook -- https://<project>.vercel.app
```

It prints `getWebhookInfo` afterwards, so a misconfiguration is visible immediately.

### 5. Tell the app where to push

In the app's environment (not this one):

```bash
TELEGRAM_SYNC_URL=https://<project>.vercel.app/api/ingest
TELEGRAM_SYNC_SECRET=<the same string as APP_SYNC_SECRET above>
```

The app builds the pusher at boot; with the URL unset the mirror is simply off and nothing else in
the app changes.

---

## The cron problem, and what to do about it

**Vercel Hobby runs cron jobs at most once a day** and ignores `*/5`-style schedules. The reminder
loop needs five minutes. Three options, in order of preference:

1. **An external scheduler (free).** Keep `vercel.json`'s `crons` for the daily jobs, and add
   cron-job.org (or Supabase `pg_cron` + `pg_net`) entries hitting:

   ```
   https://<project>.vercel.app/api/cron/reminders?key=$CRON_SECRET     every 5 minutes
   https://<project>.vercel.app/api/cron/announcements?key=$CRON_SECRET  every 10 minutes
   https://<project>.vercel.app/api/cron/remarketing?key=$CRON_SECRET    every 15 minutes
   ```

   Every cron endpoint checks `CRON_SECRET` itself and is idempotent through `sent_messages`, so
   two schedulers firing at once is harmless — the second pass sends nothing.

2. **Vercel Pro** (~$20/mo) — keeps everything on one platform.
3. Accept once-a-day delivery — which defeats the class reminder.

---

## What it does

| Cron | Schedule | Work |
|---|---|---|
| `/api/cron/reminders` | every 5 min | Each athlete's morning workout reminder at their own `reminder_time`, and "your class starts in ~an hour" inside a 45–90 minute window. |
| `/api/cron/expiry` | daily | Membership warning at 3 days, final notice on the last day, and a low-sessions warning at ≤2 left. |
| `/api/cron/announcements` | every 10 min | Polls the app's public announcements, mirrors them, broadcasts each new one once. |
| `/api/cron/remarketing` | every 15 min | Mirrors the app's retargeting rules and fires the due ones (see the panel section). |
| `/api/cron/refresh` | daily | Prunes the 90-day ledger and asks the app to re-push stale snapshots. |

All times are `Asia/Tehran`, read through `Intl` rather than a fixed offset, so a future DST
change cannot shift every reminder by an hour.

### Why "sent twice" cannot happen

Every send first claims a row in `sent_messages`, unique on `(chat_id, kind, ref)`:

- `workout-morning` — ref is the local date
- `class-reminder` — ref is `<classId>:<date>`
- `expiry` — ref is `<endDate>:warn`, `<endDate>:final`, or `<endDate>:sessions<N>`

A repeat run finds the row and skips. That is why the endpoint can be called as often as anything
likes, and why two schedulers cannot double-send.

---

## The bot's conversation

```
/start
 ├─ linked      → main menu
 └─ unlinked    → "send the number registered at the club"  [📱 ارسال شماره من]

contact received
 ├─ unknown number       → "not registered"  [🌐 ثبتنام در سایت]
 ├─ belongs to another   → "this number is already linked to another account"
 ├─ forwarded card       → ignored (contact.user_id must be the sender's)
 └─ match                → linked, welcomed, menu
```

Main menu: `برنامه امروز` · `وضعیت اشتراک` · `کلاسهای امروز` · `اطلاعیهها` · `تنظیمات اطلاعرسانی` ·
`ورود به سایت`.

Commands: `/start`, `/menu`, `/admin`, `/help`, `/unlink`, `/grant`, `/revoke`.

The phone is only ever read from Telegram's contact button — a typed number is never accepted as
proof of ownership, because it is not.

---

## The owner's panel

`/admin` opens a second surface, available only to admins. Identity is a column on `athletes`
(`is_admin`, `admin_role`), never a chat id in this project's environment — adding a second club
manager must not need a redeploy.

**The default owner** is the phone `+989333007274` (stored canonically as `09333007274`). It is
granted by a database trigger in `0002_admin_remarketing.sql`, so it applies the moment the athlete
row first exists — from a publisher push or the athlete's own first link. The trigger never demotes,
so an operator who deliberately revokes it does not have it handed back by the next data sync.

| Button | What it does |
|---|---|
| 📊 گزارش تحلیلی کامل | The report below, read live from Supabase. |
| 🎯 ریتارگتینگ و ریمارکتینگ | Every rule with an on/off switch (see below). |
| 👤 مدیران باشگاه | Who has admin, and whether they have linked Telegram. |
| 🌐 پنل مدیریت سایت | The web dashboard. |

`/grant <phone>` and `/revoke <phone>` are **owner-only** — a manager may read the report but not
hand out the ability to read it.

### The analytics report

| Line | Meaning |
|---|---|
| کل کاربران | Every athlete row known to the bot. |
| متصل به تلگرام / متصلنشده | Has a `telegram_chat_id`, or not. |
| دارای اشتراک | Has a membership pass in their snapshot. |
| اشتراک منقضی / در آستانه انقضا | `isExpired` / `isExpiringSoon` from the app's own summary. |
| اشتراک نامحدود | `totalSessions <= 0`, the app's unlimited convention. |
| فعال در ۷ روز اخیر | Snapshot refreshed inside the window — i.e. the athlete used the app. |
| مربیان فعال | Athletes with a `coach_name`. |
| مدیران | `is_admin` count. |
| ترکیب اشتراکها | Count per tier (`basic`/`plus`/`premium`/…). |
| کاربران به تفکیک باشگاه | Count per gym, top six. |

Both "expiring" and "expired" are shown separately on purpose: a pass with no sessions left is
expired whatever its end date says, and collapsing the two hides the athletes who need a renewal
call today.

### Retargeting and remarketing

The rules are written in the app's dashboard (`db.remarketingRules`, seeded from
`api/store/seeds.js#REMARKETING_SEED`) and published at its public `GET /api/remarketing/rules`.
The bot mirrors them and decides *when* each is due:

| Trigger | Fires when |
|---|---|
| `triggerHour` | The athlete's local clock is within 45 minutes past that hour, and the rule's condition holds. |
| `thresholdDays` + inactivity | No snapshot update for that many days (or no snapshot at all). |
| `thresholdDays` + subscription | Exactly that many days left, and the pass is not already expired. |
| `thresholdWorkouts` | The athlete has a plan today and a finite pass — a pitch that lands. |

Health-threshold rules (weigh-in overdue) are **skipped, not sent blind**: the snapshot carries no
last-weigh-in date yet, and a reminder that is not actually true is worse than none.

**Two switches, not one.** `enabled` is the app's flag, rewritten by the mirror on every poll;
`bot_enabled` is the owner's switch in Telegram, which the poll never touches. A rule sends only
when both say yes — so switching one off in the panel is not undone ten minutes later, and switching
one off in the dashboard still takes effect here. The panel's ✅/⬜️ shows the combined state.

Every send is claimed from the ledger as `remarketing:<ruleId>:<localDate>`, so a rule fires at most
once per athlete per day however often the cron runs.

---

## Operator tooling

```bash
npm run link -- --list                    # who is linked, and to what chat
npm run link -- --unlink <uid>            # free a chat (athlete can re-link)
npm run link -- --relink <uid> <chatId>   # force a link, for a support case
```

---

## Tests

```bash
npm test
```

Node's built-in runner, no network. `lib/` is pure — phone normalization, Jalali formatting, the
reminder and expiry decisions, message builders — and every store and Telegram client is injected,
so the whole bot is exercised against fakes. One test cross-checks `lib/phone.js` against the app's
own `api/password.js#normalizePhone`: the two must agree, or an athlete who exists is told they do
not.

---

## Layout

```
api/webhook.js          Telegram updates (secret header, update_id dedupe, always 2xx)
api/ingest.js           snapshots from the app (shared secret, upsert)
api/cron/*.js           thin wrappers: config, secret, then lib/cron/*
lib/phone.js            normalizePhone, a copy of the app's (tested against it)
lib/persian.js          Jalali dates, Persian digits — pure
lib/schedule.js         Asia/Tehran clock, the two weekday conventions, class windows
lib/messages.js         every athlete-visible string
lib/keyboards.js        inline keyboards, versioned callback_data
lib/admin-messages.js   the owner's report and switches
lib/admin.js            the admin surface: panel, report, grants
lib/handler.js          the conversation, over injected stores
lib/auth.js             phone → athlete → chat linking
lib/cron/*.js           the reminder/expiry/announcement/remarketing/refresh decisions
lib/supabase.js         the store, one named method per query
lib/telegram.js         Bot API client
lib/config.js           env, and the two constant-time secret checks
supabase/migrations/    the schema, RLS included
```

---

## Known limits

- **Phone privacy:** Telegram only reveals a phone after the athlete taps the contact button. There
  is no other way, and the bot never pretends otherwise.
- **Staleness:** a snapshot is only as fresh as the last push. The bot appends "آخرین بهروزرسانی"
  once one is more than six hours old, rather than presenting old data as current.
- **The report counts the mirrored roster, not the raw user table.** An `athletes` row exists once
  the athlete has a phone and the app has pushed for them (a state write, a membership change, or a
  chat link). An account created and never used may be absent, so "کل کاربران" can read slightly low
  on a fresh deployment until the daily refresh has run once.
- **Announcement audience:** `premium` and `free` need the athlete's subscription tier, which the
  snapshot does not carry. Those two broadcast to everyone linked; the app's in-app copy remains the
  authority on who actually sees them.
- **Admin identity lives in the database,** not in this project's environment. `is_admin` on
  `athletes` is the only thing the bot checks; a leaked `SUPABASE_SERVICE_ROLE_KEY` grants it, and
  nothing else does. Grant/revoke is owner-only and audited through the athlete row's own state.
- **Vercel Hobby crons** — see above.