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

Commands: `/start`, `/menu`, `/help`, `/unlink`.

The phone is only ever read from Telegram's contact button — a typed number is never accepted as
proof of ownership, because it is not.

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
lib/messages.js         every user-visible string
lib/keyboards.js        inline keyboards, versioned callback_data
lib/handler.js          the conversation, over injected stores
lib/auth.js             phone → athlete → chat linking
lib/cron/*.js           the reminder/expiry/announcement/refresh decisions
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
- **Announcement audience:** `premium` and `free` need the athlete's subscription tier, which the
  snapshot does not carry. Those two broadcast to everyone linked; the app's in-app copy remains the
  authority on who actually sees them.
- **Vercel Hobby crons** — see above.