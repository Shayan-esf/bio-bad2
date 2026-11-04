// Inline keyboards, pure. Callback data is short and versioned ('v1:…') so a button left in an old
// chat cannot break a later handler, and every string here is Persian because the only audience is
// Iranian athletes.

export const APP_URL = 'https://bio.delbandcare.com:9443/'

/** The one button a stranger ever sees: Telegram fills in their own phone, they do not type it. */
export const contactKeyboard = () => ({
  keyboard: [[{ text: '📱 ارسال شماره من', request_contact: true }]],
  resize_keyboard: true,
  one_time_keyboard: true
})

/** Shown under the "this number is not registered" answer. */
export const registerKeyboard = () => ({
  inline_keyboard: [[{ text: '🌐 ثبت‌نام در سایت', url: APP_URL }]]
})

const CB = {
  today: 'v1:today',
  sub: 'v1:sub',
  classes: 'v1:classes',
  ann: 'v1:ann',
  prefs: 'v1:prefs',
  menu: 'v1:menu'
}

/** The main menu. `rows` matches the persisted `athletes.reminder_*` flags for the prefs screen. */
export const mainMenuKeyboard = () => ({
  inline_keyboard: [
    [
      { text: '🏋️ برنامه امروز', callback_data: CB.today },
      { text: '🎫 وضعیت اشتراک', callback_data: CB.sub }
    ],
    [
      { text: '📅 کلاس‌های امروز', callback_data: CB.classes },
      { text: '📣 اطلاعیه‌ها', callback_data: CB.ann }
    ],
    [{ text: '🔔 تنظیمات اطلاع‌رسانی', callback_data: CB.prefs }],
    [{ text: '🌐 ورود به سایت', url: APP_URL }]
  ]
})

/** A single-row keyboard for one answer screen, always with a way back to the menu. */
export const backKeyboard = (extra = []) => ({
  inline_keyboard: [
    ...extra,
    [{ text: '🌐 ورود به سایت', url: APP_URL }],
    [{ text: '‹ منو', callback_data: CB.menu }]
  ]
})

/** Three toggles. The check mark reflects the stored flag, so a tap is a visible state change. */
export const prefsKeyboard = ({ workout = true, klass = true, expiry = true } = {}) => ({
  inline_keyboard: [
    [{ text: `${workout ? '✅' : '⬜️'} یادآور تمرین`, callback_data: 'v1:tw' }],
    [{ text: `${klass ? '✅' : '⬜️'} یادآور کلاس`, callback_data: 'v1:tc' }],
    [{ text: `${expiry ? '✅' : '⬜️'} هشدار اشتراک`, callback_data: 'v1:te' }],
    [{ text: '‹ منو', callback_data: CB.menu }]
  ]
})

/** Any CTA an announcement carries becomes one button; the menu is always underneath. */
export const announcementKeyboard = ({ ctaText, ctaUrl } = {}) => backKeyboard(
  ctaText && ctaUrl ? [[{ text: ctaText, url: ctaUrl }]] : []
)

export const CALLBACKS = CB

/** What a callback_data means, so the handler is a lookup rather than a chain of ifs. */
export function parseCallback(data) {
  const s = String(data || '')
  if (!s.startsWith('v1:')) return null
  switch (s) {
    case CB.today: return { kind: 'today' }
    case CB.sub: return { kind: 'sub' }
    case CB.classes: return { kind: 'classes' }
    case CB.ann: return { kind: 'ann' }
    case CB.prefs: return { kind: 'prefs' }
    case CB.menu: return { kind: 'menu' }
    case 'v1:tw': return { kind: 'toggle', field: 'reminder_workout' }
    case 'v1:tc': return { kind: 'toggle', field: 'reminder_class' }
    case 'v1:te': return { kind: 'toggle', field: 'reminder_expiry' }
    default: return null
  }
}