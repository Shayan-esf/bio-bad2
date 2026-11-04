// Every user-visible string, in one file, pure. Each builder takes plain data and returns
// `{ text, keyboard }`; nothing here touches a network or a database, so the whole surface can be
// snapshot-tested. Persian only — the app's audience is Iranian and the app itself defaults to fa.

import { toPersianDigits, formatJalaliLong, formatJalaliShort, weekdayName, minutesLabel } from './persian.js'
import {
  APP_URL, mainMenuKeyboard, contactKeyboard, registerKeyboard, backKeyboard,
  prefsKeyboard, announcementKeyboard
} from './keyboards.js'

/* ---------------------------------------------------------------- gates ------------------ */

export const askForPhone = () => ({
  text: 'سلام 👋\nبرای دریافت برنامه تمرین و وضعیت اشتراک، شماره موبایلی که در باشگاه ثبت کرده‌اید را ارسال کنید.',
  keyboard: contactKeyboard()
})

export const notRegistered = () => ({
  text: 'این شماره در باشگاه ثبت نشده است.\nاگر قبلاً ثبت‌نام کرده‌اید، شماره‌ای را ارسال کنید که در باشگاه برای شما ثبت شده است.',
  keyboard: registerKeyboard()
})

export const phoneBelongsToAnother = () => ({
  text: 'این شماره قبلاً به حساب تلگرام دیگری متصل شده است.\nبرای انتقال، با مدیر باشگاه تماس بگیرید.',
  keyboard: registerKeyboard()
})

export const alreadyLinked = name => ({
  text: `قبلاً متصل شده‌اید${name ? `، ${name} عزیز` : ''} ✅`,
  keyboard: mainMenuKeyboard()
})

export const welcome = name => ({
  text: `خوش آمدید${name ? `، ${name} عزیز` : ''} 🎉\nاز منوی زیر، برنامه امروز و وضعیت اشتراک خود را ببینید.`,
  keyboard: mainMenuKeyboard()
})

export const unlinked = () => ({
  text: 'اتصال حساب تلگرام شما قطع شد.\nبرای اتصال مجدد، دوباره شماره خود را ارسال کنید.',
  keyboard: contactKeyboard()
})

export const mainMenu = name => ({
  text: `${name ? `${name} عزیز، ` : ''}یکی از گزینه‌ها را انتخاب کنید.`,
  keyboard: mainMenuKeyboard()
})

export const helpText = () => ({
  text: 'با دکمه‌های زیر برنامه تمرین امروز، وضعیت اشتراک، کلاس‌های امروز و اطلاعیه‌های باشگاه را ببینید.\nبرای قطع اتصال حساب: /unlink',
  keyboard: mainMenuKeyboard()
})

/* ---------------------------------------------------------------- today's plan ----------- */

const STALE_HOURS = 6

/**
 * Today's routine. `snapshot` is the row from `athlete_snapshot`:
 * `{ today_iso, today_routine_name, today_routine_emoji, today_is_rest, updated_at }`.
 * A missing snapshot is the state an athlete is in for up to a day after linking, before the
 * first push lands — say so plainly rather than answering with an empty card.
 */
export function todayPlan(snapshot, now = new Date()) {
  if (!snapshot) {
    return {
      text: 'اطلاعات شما در حال آماده‌سازی است ⏳\nبه‌زودی برنامه تمرین امروز از طرف باشگاه ارسال می‌شود.',
      keyboard: backKeyboard()
    }
  }
  const dateLine = snapshot.today_iso ? formatJalaliLong(snapshot.today_iso) : ''
  const stale = isStale(snapshot.updated_at, now)
  const footer = stale ? `\n\n⚠️ آخرین به‌روزرسانی: ${hoursAgo(snapshot.updated_at, now)} پیش` : ''

  if (snapshot.today_is_rest || !snapshot.today_routine_name) {
    return {
      text: `${dateLine ? `📅 ${dateLine}\n` : ''}امروز روز استراحت است 🌿\nبدن شما به ریکاوری نیاز دارد.${footer}`,
      keyboard: backKeyboard()
    }
  }
  const emoji = snapshot.today_routine_emoji || '🏋️'
  return {
    text: `${dateLine ? `📅 ${dateLine}\n` : ''}${emoji} برنامه امروز: ${snapshot.today_routine_name}${footer}\n\nجزئیات حرکات و ثبت تمرین در سایت.`,
    keyboard: backKeyboard()
  }
}

/* ---------------------------------------------------------------- membership ------------- */

/**
 * Membership card. `membership` is the summary the publisher derived:
 * `{ gymName, planName, endDate, totalSessions, remainingSessions, isUnlimited, isExpired,
 *    isExpiringSoon, daysRemaining }`.
 */
export function membershipCard(membership) {
  if (!membership) {
    return {
      text: 'اشتراکی برای حساب شما ثبت نشده است.\nبرای خرید یا تمدید اشتراک با باشگاه تماس بگیرید.',
      keyboard: backKeyboard()
    }
  }
  const lines = []
  if (membership.gymName) lines.push(`🏢 ${membership.gymName}`)
  if (membership.planName) lines.push(`🎫 ${membership.planName}`)

  if (membership.isUnlimited) {
    lines.push('♾ جلسات: نامحدود')
  } else if (Number.isFinite(Number(membership.remainingSessions))) {
    const remaining = Number(membership.remainingSessions)
    const total = Number(membership.totalSessions) || 0
    lines.push(`🔢 جلسات باقی‌مانده: ${toPersianDigits(remaining)}${total ? ` از ${toPersianDigits(total)}` : ''}`)
  }

  if (membership.endDate) lines.push(`📆 اعتبار تا: ${formatJalaliShort(membership.endDate)}`)

  if (membership.isExpired) {
    lines.push('\n⛔️ اشتراک شما منقضی شده است.')
  } else if (membership.isExpiringSoon) {
    const days = Number(membership.daysRemaining)
    lines.push(`\n⚠️ ${Number.isFinite(days) && days > 0 ? `تنها ${toPersianDigits(days)} روز` : 'کمتر از یک روز'} از اعتبار اشتراک باقی مانده است.`)
  } else if (Number.isFinite(Number(membership.daysRemaining)) && Number(membership.daysRemaining) > 0) {
    lines.push(`⏳ ${toPersianDigits(membership.daysRemaining)} روز تا پایان اشتراک`)
  }

  return { text: lines.join('\n'), keyboard: backKeyboard() }
}

/* ---------------------------------------------------------------- classes ---------------- */

/**
 * Today's classes for the athlete's gym. `classes` is an array of
 * `{ title, startTime, coachName, room }` already filtered to today and sorted by start.
 */
export function classesToday(classes, iso) {
  const head = iso ? `📅 ${formatJalaliLong(iso)}\n` : ''
  if (!Array.isArray(classes) || !classes.length) {
    return {
      text: `${head}امروز کلاسی برای شما ثبت نشده است.`,
      keyboard: backKeyboard()
    }
  }
  const lines = classes.map(c => {
    const time = toPersianDigits(String(c.startTime || '').replace(/:/g, ':'))
    const bits = [c.title, c.coachName ? `مربی ${c.coachName}` : '', c.room || ''].filter(Boolean)
    return `🕒 ${time}\n${bits.join(' · ')}`
  })
  return {
    text: `${head}کلاس‌های امروز:\n\n${lines.join('\n\n')}`,
    keyboard: backKeyboard()
  }
}

/** The cron's class reminder, sent inside the pre-class window. */
export function classReminder({ title, startTime, coachName, room }, minutes) {
  const when = Number.isFinite(minutes) ? ` (${minutesLabel(minutes)} دیگر)` : ''
  const bits = [coachName ? `مربی ${coachName}` : '', room || ''].filter(Boolean)
  return {
    text: `⏰ کلاس شما${when}:\n🕒 ${toPersianDigits(String(startTime || ''))} — ${title}${bits.length ? `\n${bits.join(' · ')}` : ''}`,
    keyboard: backKeyboard()
  }
}

/* ---------------------------------------------------------------- announcements ---------- */

/** The last few live announcements. `items` is `{ title, body, ctaText, ctaUrl }`. */
export function announcementsList(items) {
  const list = Array.isArray(items) ? items.slice(0, 5) : []
  if (!list.length) {
    return { text: 'در حال حاضر اطلاعیه‌ای وجود ندارد.', keyboard: backKeyboard() }
  }
  return {
    text: list.map(a => `📣 ${a.title}\n${truncate(a.body, 200)}`).join('\n\n'),
    keyboard: announcementKeyboard(list[0])
  }
}

/** A broadcast to one athlete: the announcement does not need the menu bolted on. */
export function announcementBroadcast(a) {
  return {
    text: `📣 ${a.title}\n\n${truncate(a.body, 700)}`,
    keyboard: announcementKeyboard(a)
  }
}

/* ---------------------------------------------------------------- reminders -------------- */

export const workoutReminder = ({ routineName, emoji }) => ({
  text: `☀️ صبح بخیر! امروز برنامه شما: ${emoji || '🏋️'} ${routineName}\n\nبرای دیدن جزئیات، دکمه زیر را بزنید.`,
  keyboard: backKeyboard()
})

export const restDayReminder = () => ({
  text: '☀️ صبح بخیر! امروز روز استراحت است 🌿\nبدن شما به ریکاوری نیاز دارد.',
  keyboard: backKeyboard()
})

/** Fired when `daysRemaining === 3` and again on the last day. */
export function expiryNotice({ gymName, daysRemaining, endDate, expired = false }) {
  if (expired) {
    return {
      text: `⛔️ اشتراک شما در ${gymName || 'باشگاه'} منقضی شده است.\nبرای ادامه تمرینات، اشتراک خود را تمدید کنید.`,
      keyboard: backKeyboard()
    }
  }
  return {
    text: `⚠️ تنها ${toPersianDigits(daysRemaining)} روز از اعتبار اشتراک شما در ${gymName || 'باشگاه'} باقی مانده است.${endDate ? `\n📆 تاریخ پایان: ${formatJalaliShort(endDate)}` : ''}\nبرای تمدید با باشگاه تماس بگیرید.`,
    keyboard: backKeyboard()
  }
}

/** A class reminder's short form, used when the athlete's class row has only a title. */
export const classReminderPlain = (title, startTime, minutes) => ({
  text: `⏰ کلاس ${title}${Number.isFinite(minutes) ? ` (${minutesLabel(minutes)} دیگر)` : ''} — ${toPersianDigits(String(startTime || ''))}`,
  keyboard: backKeyboard()
})

/* ---------------------------------------------------------------- prefs ------------------ */

export const prefsScreen = flags => ({
  text: 'اطلاع‌رسانی‌های تلگرام را روشن یا خاموش کنید.\nاین تنظیمات فقط روی پیام‌های تلگرام اثر دارد.',
  keyboard: prefsKeyboard(flags)
})

/* ---------------------------------------------------------------- helpers ---------------- */

const truncate = (text, max) => {
  const s = String(text || '').trim()
  return s.length > max ? s.slice(0, max - 1) + '…' : s
}

const isStale = (updatedAt, now) => {
  const t = updatedAt ? Date.parse(updatedAt) : NaN
  return Number.isFinite(t) && now.getTime() - t > STALE_HOURS * 3600000
}

const hoursAgo = (updatedAt, now) => {
  const t = updatedAt ? Date.parse(updatedAt) : NaN
  if (!Number.isFinite(t)) return ''
  const hours = Math.max(1, Math.round((now.getTime() - t) / 3600000))
  return `${toPersianDigits(hours)} ساعت`
}

export { APP_URL, weekdayName }