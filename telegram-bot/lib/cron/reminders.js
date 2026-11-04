// The reminders pass, as pure decision logic over an injected store and Telegram client. The Vercel
// function in api/cron/reminders.js is a thin wrapper: it loads config, checks the secret and calls
// this. Keeping the decisions here is what lets the whole thing be tested with a fake clock.
//
// Idempotency is the ledger, not the clock. Every send first claims a row in `sent_messages` keyed
// by (chat, kind, ref); a second run, or a second scheduler firing at the same moment, finds the
// row taken and sends nothing. That is what makes it safe to call this as often as anything likes —
// which the Hobby plan's cron limits make necessary (see README).

import { localParts, minutesUntil, inWindow, minutesOfDay } from '../schedule.js'
import { pacedFanOut } from '../rate-limit.js'
import * as M from '../messages.js'

// A class reminder fires once the class is this far away, and stays due until the upper bound — so
// a restart or a slow run inside the window still delivers it.
export const CLASS_WINDOW_LO = 45
export const CLASS_WINDOW_HI = 90
// Catch-up for the morning reminder: one set for 07:00 is still owed at 07:25, but not at noon.
// Past the window the day is skipped rather than delivered at a time nobody asked for.
export const MORNING_CATCHUP_MIN = 30

/**
 * @param {{ store: object, telegram: object, now?: Date, fetchImpl?: typeof fetch }} deps
 */
export async function runReminders({ store, telegram, now = new Date() }) {
  const summary = { athletes: 0, workoutSent: 0, classSent: 0, failed: 0 }

  const athletes = await store.linkedAthletes()
  summary.athletes = athletes.length
  if (!athletes.length) return summary

  const snapshots = await store.snapshotsFor(athletes.map(a => a.uid))
  const byUid = new Map(snapshots.map(s => [s.uid, s]))

  const results = await pacedFanOut(athletes, async athlete => {
    const parts = localParts(now, athlete.tz || 'Asia/Tehran')
    const today = todayFrom(byUid.get(athlete.uid), parts.iso)

    let workout = false
    if (athlete.reminder_workout !== false) {
      workout = await maybeSendWorkout({ store, telegram, athlete, today, parts })
    }

    let klass = 0
    if (athlete.reminder_class !== false) {
      klass = await sendClassReminders({ store, telegram, athlete, parts, now })
    }
    return { workout, klass }
  })

  for (const r of results) {
    if (!r.ok) { summary.failed++; continue }
    if (r.value.workout) summary.workoutSent++
    summary.classSent += r.value.klass
  }
  return summary
}

async function maybeSendWorkout({ store, telegram, athlete, today, parts }) {
  if (!today) return false
  // A rest day is still worth a message: an athlete who does not know it is a rest day turns up and
  // trains anyway, which is the opposite of what the plan wants.
  const reminderMinutes = minutesOfDay(athlete.reminder_time || '07:00')
  if (!Number.isFinite(reminderMinutes)) return false
  // Negative before the athlete's chosen time, so this window is what stops an early send.
  const late = parts.minutes - reminderMinutes
  if (!inWindow(late, 0, MORNING_CATCHUP_MIN)) return false

  const claimed = await store.claimMessage(athlete.telegram_chat_id, 'workout-morning', parts.iso)
  if (!claimed) return false

  const message = today.isRest
    ? M.restDayReminder()
    : M.workoutReminder({ routineName: today.name, emoji: today.emoji })
  await telegram.sendMessage(athlete.telegram_chat_id, message.text, message.keyboard)
  return true
}

async function sendClassReminders({ store, telegram, athlete, parts, now }) {
  const rows = await store.classesStarting(parts.iso)
  const mine = rows.filter(c => !athlete.gym_id || c.gym_id === athlete.gym_id)
  let sent = 0
  for (const row of mine) {
    const start = String(row.start_hhmm || '').trim()
    const minutes = classMinutesAway(now, row, parts.iso, start, athlete.tz)
    if (!inWindow(minutes, CLASS_WINDOW_LO, CLASS_WINDOW_HI)) continue
    const claimed = await store.claimMessage(athlete.telegram_chat_id, 'class-reminder', `${row.id}:${parts.iso}`)
    if (!claimed) continue
    const message = M.classReminder({
      title: row.title, startTime: start, coachName: row.coach_name, room: row.room
    }, minutes)
    await telegram.sendMessage(athlete.telegram_chat_id, message.text, message.keyboard)
    sent++
  }
  return sent
}

/** Minutes until a class starts, preferring the schedule entry's own ISO stamp over a re-parse. */
export function classMinutesAway(now, row, iso, startHhmm, tz) {
  const entry = Array.isArray(row.schedule) ? row.schedule.find(s => s?.iso === iso) : null
  if (entry?.startIso) {
    const ms = Date.parse(entry.startIso)
    if (Number.isFinite(ms)) return Math.round((ms - now.getTime()) / 60000)
  }
  return minutesUntil(now, iso, startHhmm, tz)
}

/**
 * Today's session for one athlete. `week_ahead` is preferred because it is dated per day, so a
 * snapshot pushed yesterday still answers today correctly; `today_*` is the fallback for a payload
 * that carried no week. Null means "nothing to say" — either no snapshot at all, or a snapshot for
 * a different day, which must not be presented as today's plan.
 */
export function todayFrom(snapshot, iso) {
  if (!snapshot) return null
  const week = Array.isArray(snapshot.week_ahead) ? snapshot.week_ahead : []
  const entry = week.find(d => d?.iso === iso)
  if (entry) {
    return entry.rest || !entry.name
      ? { isRest: true, name: '', emoji: '' }
      : { isRest: false, name: entry.name, emoji: entry.emoji || '' }
  }
  const todayIso = snapshot.today_iso ? String(snapshot.today_iso).slice(0, 10) : ''
  if (todayIso && todayIso !== iso) return null
  if (snapshot.today_is_rest) return { isRest: true, name: '', emoji: '' }
  if (!snapshot.today_routine_name) return null
  return { isRest: false, name: snapshot.today_routine_name, emoji: snapshot.today_routine_emoji || '' }
}