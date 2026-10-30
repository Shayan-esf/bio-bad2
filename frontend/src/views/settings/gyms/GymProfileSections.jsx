import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Static pieces of the gym profile sheet: the card shell, the live-capacity panel, the
// membership steps and the FAQ. Split out so GymProfileModal stays a readable page.
export function Section({ icon, title, hint, children, tone = 'blue' }) {
  const toneClass = {
    blue: 'bg-gradient-to-br from-blue-500/20 to-blue-500/5 text-blue-600 dark:text-blue-300 ring-blue-500/20',
    amber: 'bg-gradient-to-br from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-300 ring-amber-500/20',
    sky: 'bg-gradient-to-br from-sky-500/20 to-sky-500/5 text-sky-600 dark:text-sky-300 ring-sky-500/20',
    rose: 'bg-gradient-to-br from-rose-500/20 to-rose-500/5 text-rose-600 dark:text-rose-300 ring-rose-500/20',
    emerald: 'bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20',
  }[tone]
  const accentClass = {
    blue: 'from-blue-500/50 via-blue-500/15',
    amber: 'from-amber-500/50 via-amber-500/15',
    sky: 'from-sky-500/50 via-sky-500/15',
    rose: 'from-rose-500/50 via-rose-500/15',
    emerald: 'from-emerald-500/50 via-emerald-500/15',
  }[tone]

  return (
    <section className="relative rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <span className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-l to-transparent ${accentClass}`} />
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-inset ${toneClass}`}>
            <Icon name={icon} size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
            {hint && <p className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
}

export function GymCapacityCard({ capacity, attendance, coachCount, classesCount, sessionCount }) {
  const freeSeats = Math.max(0, capacity - attendance)
  const full = capacity > 0 && freeSeats === 0
  const usedPct = capacity > 0 ? Math.min(100, Math.round((attendance / capacity) * 100)) : 0

  const stats = [
    { icon: 'personCircle', value: `${toPersianDigits(coachCount)} مربی`, label: 'مربیان مستقر' },
    { icon: 'calendar', value: `${toPersianDigits(classesCount)} کلاس`, label: 'کلاس‌های فعال' },
    { icon: 'clock', value: `${toPersianDigits(sessionCount)} سانس`, label: 'برنامه روزانه' },
  ]

  return (
    <section className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-[var(--label-3)]">ظرفیت سالن همین حالا</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-[var(--label)] tabular-nums">
                {toPersianDigits(attendance)}
              </span>
              <span className="text-[11px] font-bold text-[var(--label-3)]">
                / {toPersianDigits(capacity)} نفر
              </span>
            </div>
          </div>
          <span
            className={`shrink-0 text-[10px] font-black px-2.5 py-1.5 rounded-full inline-flex items-center gap-1 ${
              full
                ? 'bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]'
                : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
            }`}
          >
            <Icon name={full ? 'users' : 'checkCircle'} size={11} />
            {full ? 'ظرفیت تکمیل' : `${toPersianDigits(freeSeats)} جای خالی`}
          </span>
        </div>

        <div
          className="mt-3 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-valuenow={Math.min(attendance, capacity)}
          aria-label="درصد پر شدن ظرفیت سالن"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-blue-500 transition-all"
            style={{ width: `${usedPct}%` }}
          />
        </div>
        <div className="mt-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
          {toPersianDigits(usedPct)}٪ ظرفیت پر شده
        </div>
      </div>

      <div className="grid grid-cols-3 border-t border-[var(--sep)]">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`px-1.5 py-3 flex flex-col items-center text-center gap-1 min-w-0 ${index > 0 ? 'border-s border-[var(--sep)]' : ''}`}
          >
            <span className="w-7 h-7 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Icon name={stat.icon} size={14} />
            </span>
            <div className="text-[11px] sm:text-[12px] font-black text-[var(--label)] leading-none truncate max-w-full">
              {stat.value}
            </div>
            <div className="text-[8.5px] sm:text-[9.5px] text-[var(--label-3)] font-bold leading-tight">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- schedule: today's state, closed days, gender tabs, holiday notice ---------- */

const WEEK_DAYS = [
  { id: 6, name: 'شنبه', short: 'ش' },
  { id: 0, name: 'یکشنبه', short: 'ی' },
  { id: 1, name: 'دوشنبه', short: 'د' },
  { id: 2, name: 'سه‌شنبه', short: 'س' },
  { id: 3, name: 'چهارشنبه', short: 'چ' },
  { id: 4, name: 'پنجشنبه', short: 'پ' },
  { id: 5, name: 'جمعه', short: 'ج' },
]

const GENDERS = {
  women: {
    key: 'women',
    label: 'بانوان',
    icon: 'flower',
    chip: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-500',
    rail: 'bg-fuchsia-500',
    tabActive: 'bg-fuchsia-500 text-white border-fuchsia-500 shadow-sm shadow-fuchsia-500/25',
    tabIdle: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/20',
    banner: 'bg-fuchsia-500/[0.08] border-fuchsia-500/25',
    bannerIcon: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300',
  },
  men: {
    key: 'men',
    label: 'آقایان',
    icon: 'person',
    chip: 'bg-blue-500/12 text-blue-600 dark:text-blue-300',
    dot: 'bg-blue-500',
    rail: 'bg-blue-500',
    tabActive: 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/25',
    tabIdle: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    banner: 'bg-blue-500/[0.08] border-blue-500/25',
    bannerIcon: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  },
  general: {
    key: 'general',
    label: 'عمومی',
    icon: 'users',
    chip: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    rail: 'bg-emerald-500',
    tabActive: 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/25',
    tabIdle: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
    banner: 'bg-emerald-500/[0.08] border-emerald-500/25',
    bannerIcon: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  },
}

const DAY_STATE_LABEL = {
  closed: 'تعطیل',
  women: 'بانوان',
  men: 'آقایان',
  general: 'عمومی',
  unknown: '—',
}

function detectGender(text) {
  if (/بانو|زن|خانم|دختر/.test(text)) return 'women'
  if (/آقا|مرد|پسر/.test(text)) return 'men'
  return 'general'
}

// Sessions arrive in two shapes: the admin form stores { title, time }, the seed also keeps
// { gender, days, note, private } so a gym can describe men/women days and closures.
export function normalizeGymSessions(sessions) {
  return (Array.isArray(sessions) ? sessions : [])
    .map((raw, index) => {
      const item = typeof raw === 'string' ? { title: raw } : raw
      if (!item || typeof item !== 'object') return null
      const rawTitle = String(item.title || item.label || '').trim()
      const time = String(item.time || [item.start, item.end].filter(Boolean).join(' - ')).trim()
      const gender = ['women', 'men', 'general'].includes(item.gender) ? item.gender : detectGender(rawTitle)
      const days = Array.isArray(item.days)
        ? [...new Set(item.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
        : []
      const title = rawTitle
        .replace(/بانوان|آقایان|خانم‌ها|آقاها|مردان|زنان/g, ' ')
        .replace(/مخصوص|ویژه|سانس/g, ' ')
        .replace(/[()·•\-–—]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      return {
        id: item.id || `session-${index}`,
        title,
        rawTitle,
        time,
        gender,
        days,
        note: String(item.note || '').trim(),
        isPrivate: Boolean(item.private || item.isPrivate) || /خصوصی|اختصاصی|VIP/i.test(rawTitle),
      }
    })
    .filter(Boolean)
}

// A gym whose whole schedule is one gender is a women-only / men-only facility.
export function gymAudience(sessions) {
  const list = normalizeGymSessions(sessions)
  if (!list.length) return null
  const kinds = new Set(list.map(s => s.gender))
  if (kinds.size !== 1) return null
  const kind = [...kinds][0]
  return kind === 'women' || kind === 'men' ? kind : null
}

export function GymSchedule({ sessions = [], closedOnWeekends = false, closedOnHolidays = false, hoursNote = '' }) {
  const normalized = useMemo(() => normalizeGymSessions(sessions), [sessions])
  const [tab, setTab] = useState('all')

  const present = ['women', 'men', 'general'].filter(g => normalized.some(s => s.gender === g))
  const tabs = [
    { key: 'all', label: 'همه', icon: 'users', count: normalized.length },
    ...present.map(g => ({ key: g, ...GENDERS[g], count: normalized.filter(s => s.gender === g).length })),
  ]
  const activeTab = tabs.some(t => t.key === tab) ? tab : 'all'
  const visible = activeTab === 'all' ? normalized : normalized.filter(s => s.gender === activeTab)

  const hasDays = normalized.some(s => s.days.length > 0)
  const todayId = new Date().getDay()
  const dayInfo = WEEK_DAYS.map(day => {
    const kinds = new Set(normalized.filter(s => s.days.includes(day.id)).map(s => s.gender))
    let kind = 'unknown'
    if (closedOnWeekends && day.id === 5) kind = 'closed'
    else if (kinds.size > 1) kind = 'general'
    else if (kinds.size === 1) kind = [...kinds][0]
    else if (hasDays) kind = 'closed'
    return { ...day, kind }
  })
  const today = dayInfo.find(d => d.id === todayId) || { kind: 'unknown' }

  const todaySessions = normalized.filter(
    s => s.days.includes(todayId) && (today.kind === 'general' || s.gender === today.kind)
  )
  const todayTimes = todaySessions.map(s => s.time).filter(Boolean).slice(0, 3)
  const todayTone =
    today.kind === 'unknown' || today.kind === 'closed'
      ? {
        box: 'bg-[var(--surface-2)] border-[var(--sep)]',
        icon: today.kind === 'closed' ? 'bg-[var(--surface-3)] text-[var(--label-2)]' : 'bg-[var(--surface-3)] text-[var(--label-3)]',
        name: today.kind === 'closed' ? 'calendar' : 'info',
      }
      : { box: GENDERS[today.kind].banner, icon: GENDERS[today.kind].bannerIcon, name: GENDERS[today.kind].icon }

  const todayTitle = {
    closed: 'امروز سالن تعطیل است',
    women: 'امروز مخصوص بانوان',
    men: 'امروز مخصوص آقایان',
    general: 'امروز سالن باز است',
    unknown: 'برنامه امروز ثبت نشده',
  }[today.kind]

  const todaySubtitle =
    today.kind === 'closed'
      ? closedOnWeekends && todayId === 5
        ? 'جمعه‌ها سالن تعطیل است؛ از شنبه دوباره باز می‌شود.'
        : 'برای سانس‌های فوق‌برنامه با پذیرش باشگاه تماس بگیرید.'
      : today.kind === 'unknown'
        ? 'برای ساعت‌های آزاد و روزهای حضور با باشگاه هماهنگ کنید.'
        : todayTimes.length
          ? todayTimes.map(t => toPersianDigits(t)).join(' · ')
          : 'سانس‌های امروز را در فهرست پایین ببینید.'

  return (
    <Section
      icon="clock"
      title="برنامه سانس‌ها و روزهای باشگاه"
      hint={normalized.length ? `${toPersianDigits(normalized.length)} سانس ثبت‌شده` : 'ساعات کاری مجموعه'}
      tone="sky"
    >
      {normalized.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] p-4 text-center">
          <span className="w-10 h-10 rounded-2xl bg-[var(--surface-3)] text-[var(--label-3)] flex items-center justify-center mx-auto">
            <Icon name="clock" size={18} />
          </span>
          <div className="mt-2 text-[12px] font-black text-[var(--label)]">برنامه سانس‌ها هنوز ثبت نشده</div>
          <div className="mt-1 text-[10.5px] text-[var(--label-3)] font-medium">
            برای ساعت‌های آزاد و رزرو با باشگاه تماس بگیرید.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Today */}
          <div className={`rounded-2xl border p-3 flex items-center gap-3 ${todayTone.box}`}>
            <span className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${todayTone.icon}`}>
              <Icon name={todayTone.name} size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-black text-[var(--label)] leading-tight">{todayTitle}</div>
              <div className="text-[10.5px] text-[var(--label-2)] font-medium mt-0.5 leading-relaxed">{todaySubtitle}</div>
            </div>
            {today.kind !== 'unknown' && (
              <span
                className={`shrink-0 text-[9px] font-black px-2 py-1 rounded-full ${
                  today.kind === 'closed'
                    ? 'bg-[var(--surface-3)] text-[var(--label-2)]'
                    : GENDERS[today.kind].chip
                }`}
              >
                {DAY_STATE_LABEL[today.kind]}
              </span>
            )}
          </div>

          {/* Week at a glance — the closed days and whose day each one is */}
          {hasDays && (
            <div>
              <div className="grid grid-cols-7 gap-1">
                {dayInfo.map(day => {
                  const isToday = day.id === todayId
                  const tone = GENDERS[day.kind]
                  return (
                    <div
                      key={day.id}
                      title={`${day.name} · ${DAY_STATE_LABEL[day.kind]}`}
                      aria-label={`${day.name} · ${DAY_STATE_LABEL[day.kind]}`}
                      className={`rounded-xl border px-0.5 py-1.5 flex flex-col items-center gap-1 ${
                        isToday
                          ? 'border-blue-500/50 bg-blue-500/10'
                          : 'border-[var(--sep)] bg-[var(--surface-2)]'
                      } ${day.kind === 'closed' ? 'opacity-75' : ''}`}
                    >
                      <span className={`text-[9px] font-black ${isToday ? 'text-blue-600 dark:text-blue-300' : 'text-[var(--label-2)]'}`}>
                        {day.short}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${tone ? tone.dot : 'bg-[var(--label-3)]/40'}`} />
                      <span className="text-[7.5px] font-bold text-[var(--label-3)] leading-none truncate max-w-full">
                        {DAY_STATE_LABEL[day.kind]}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-center gap-3 flex-wrap text-[8.5px] font-bold text-[var(--label-3)]">
                {['women', 'men', 'general'].map(g => (
                  <span key={g} className="inline-flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${GENDERS[g].dot}`} />
                    {GENDERS[g].label}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--label-3)]/40" />
                  تعطیل
                </span>
              </div>
            </div>
          )}

          {/* Gender tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {tabs.map(t => {
              const active = activeTab === t.key
              const tone = GENDERS[t.key]
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[10px] font-black transition-all cursor-pointer ${
                    active
                      ? (tone ? tone.tabActive : 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/25')
                      : (tone ? tone.tabIdle : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)]')
                  }`}
                >
                  <Icon name={t.icon} size={11} />
                  {t.label}
                  <span className={`text-[8.5px] tabular-nums ${active ? 'opacity-90' : 'opacity-70'}`}>
                    {toPersianDigits(t.count)}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Sessions */}
          <div className="space-y-2">
            {visible.map(session => {
              const tone = GENDERS[session.gender]
              return (
                <div
                  key={session.id}
                  className="relative rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 ps-3.5 overflow-hidden"
                >
                  <span className={`absolute inset-y-2 start-0 w-[3px] rounded-full ${tone.rail}`} />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full ${tone.chip}`}>
                          <Icon name={tone.icon} size={10} />
                          {tone.label}
                        </span>
                        {session.isPrivate && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300">
                            <Icon name="award" size={10} />
                            اختصاصی
                          </span>
                        )}
                        {session.title && (
                          <span className="text-[10.5px] font-bold text-[var(--label-2)] truncate">{session.title}</span>
                        )}
                      </div>
                      {session.time && (
                        <div className="mt-1 text-[12.5px] font-black text-[var(--label)] tabular-nums">
                          {toPersianDigits(session.time)}
                        </div>
                      )}
                      {session.note && (
                        <div className="mt-1 text-[10px] text-[var(--label-3)] font-medium leading-relaxed">
                          {session.note}
                        </div>
                      )}
                    </div>
                    {session.days.length > 0 && (
                      <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                        {WEEK_DAYS.map(day => (
                          <span
                            key={day.id}
                            title={day.name}
                            className={`w-1 h-5 rounded-full ${session.days.includes(day.id) ? tone.rail : 'bg-[var(--sep)]'}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {(closedOnHolidays || closedOnWeekends || hoursNote) && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.07] p-2.5 flex items-start gap-2">
              <Icon name="info" size={12} className="text-amber-600 dark:text-amber-300 mt-0.5 shrink-0" />
              <div className="min-w-0 space-y-0.5">
                {closedOnHolidays && (
                  <div className="text-[10.5px] font-black text-amber-700 dark:text-amber-300">
                    در تعطیلات رسمی سالن تعطیل است
                  </div>
                )}
                {closedOnWeekends && (
                  <div className="text-[10.5px] font-black text-amber-700 dark:text-amber-300">
                    جمعه‌ها سالن تعطیل است
                  </div>
                )}
                {hoursNote && (
                  <div className="text-[10px] leading-relaxed text-[var(--label-2)] font-medium">{hoursNote}</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Section>
  )
}

const STEPS = [
  {
    icon: 'mapPin',
    title: 'انتخاب باشگاه',
    desc: 'باشگاه همکار نزدیک خودتان را از فهرست بیوپاد انتخاب و به‌عنوان باشگاه فعال ثبت کنید',
  },
  {
    icon: 'shieldCheck',
    title: 'ورود با گیت هوشمند',
    desc: 'با کارت دیجیتال بیوپاد یا اسکن گیت بدون تماس وارد سالن شوید',
  },
  {
    icon: 'calendar',
    title: 'رزرو سانس و کلاس',
    desc: 'از برنامه روزانه باشگاه سانس یا کلاس دلخواهتان را انتخاب کنید',
  },
  {
    icon: 'chartLine',
    title: 'پایش حضور و پیشرفت',
    desc: 'حضور، ست‌ها و پیشرفت تمرین‌تان در بیوپاد ثبت و پیگیری می‌شود',
  },
]

export function GymMembershipSteps() {
  return (
    <Section
      icon="steps"
      title="چطور از باشگاه استفاده کنم؟"
      hint="از انتخاب باشگاه تا پایش حضور"
      tone="emerald"
    >
      <ol className="relative m-0 p-0 list-none">
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative flex gap-3 pb-4 last:pb-0">
            {index < STEPS.length - 1 && (
              <span className="absolute top-8 start-4 bottom-0 w-px bg-gradient-to-b from-blue-500/40 to-transparent" />
            )}
            <span className="relative z-10 w-8 h-8 rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-300 border border-blue-500/25 flex items-center justify-center shrink-0">
              <Icon name={step.icon} size={14} />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-black text-blue-600 dark:text-blue-300">
                  {toPersianDigits(index + 1)}
                </span>
                <h4 className="text-[12px] font-black text-[var(--label)] m-0">{step.title}</h4>
              </div>
              <p className="text-[10.5px] text-[var(--label-2)] leading-relaxed m-0 mt-0.5">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

const FAQS = [
  {
    q: 'عضویت در باشگاه چطور ثبت می‌شود؟',
    a: 'این باشگاه را از همین صفحه به‌عنوان باشگاه فعال انتخاب کنید؛ سپس شهریه و مدت عضویت را با مدیریت باشگاه هماهنگ کنید. کارت دیجیتال بیوپاد پس از فعال‌سازی صادر می‌شود.',
  },
  {
    q: 'برای ورود به سالن چه چیزی لازم است؟',
    a: 'کارت دیجیتال بیوپاد یا اسکن گیت هوشمند. پس از انتخاب باشگاه، کارت شما در بخش باشگاه‌های متصل در دسترس است.',
  },
  {
    q: 'سانس‌ها و کلاس‌ها را چطور ببینم؟',
    a: 'برنامه روزانه در بخش «ساعات کاری و سانس‌ها» همین صفحه آمده است. برای کلاس‌های گروهی، ظرفیت و ساعت را با باشگاه هماهنگ کنید.',
  },
  {
    q: 'شهریه ماهانه شامل چه چیزهایی است؟',
    a: 'شهریه آزاد باشگاه شامل دسترسی به سالن و امکانات پایه است. کلاس‌های تخصصی، مربی خصوصی یا خدمات تکمیلی ممکن است هزینه جداگانه داشته باشند.',
  },
]

export function GymFaq() {
  const [openFaq, setOpenFaq] = useState(null)
  return (
    <Section
      icon="info"
      title="سوالات متداول"
      hint="پاسخ کوتاه به سوال‌های قبل از عضویت"
    >
      <div className="space-y-2">
        {FAQS.map((item, index) => {
          const open = openFaq === index
          return (
            <div key={item.q} className="rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(open ? null : index)}
                aria-expanded={open}
                aria-controls={`gym-faq-${index}`}
                className="w-full flex items-center gap-2.5 p-3 text-start cursor-pointer"
              >
                <span className="w-6 h-6 rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                  <Icon name="info" size={12} />
                </span>
                <span className="flex-1 min-w-0 text-[11.5px] font-black text-[var(--label)]">{item.q}</span>
                <Icon
                  name="chevronDown"
                  size={14}
                  className={`text-[var(--label-3)] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <div id={`gym-faq-${index}`} className="px-3 pb-3 ps-11 text-[10.5px] leading-relaxed text-[var(--label-2)]">
                  {item.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
