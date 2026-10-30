import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// A new gym starts with the same two sessions the server seeds, so what the admin sees is
// what gets stored. Days stay empty until the admin picks them: no days means "not published".
const DEFAULT_SESSIONS = [
  { id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ الی ۲۳:۰۰', gender: 'men', days: [], note: '', private: false },
  { id: 'women', title: 'سانس بانوان', time: '۰۸:۰۰ الی ۱۳:۳۰', gender: 'women', days: [], note: '', private: false },
]

const WEEK = [
  { id: 6, short: 'ش', name: 'شنبه' },
  { id: 0, short: 'ی', name: 'یکشنبه' },
  { id: 1, short: 'د', name: 'دوشنبه' },
  { id: 2, short: 'س', name: 'سه‌شنبه' },
  { id: 3, short: 'چ', name: 'چهارشنبه' },
  { id: 4, short: 'پ', name: 'پنجشنبه' },
  { id: 5, short: 'ج', name: 'جمعه' },
]

const GENDER_OPTIONS = [
  { key: 'women', label: 'بانوان', icon: 'flower', active: 'bg-fuchsia-500 text-white border-fuchsia-500' },
  { key: 'men', label: 'آقایان', icon: 'person', active: 'bg-blue-500 text-white border-blue-500' },
  { key: 'general', label: 'عمومی', icon: 'users', active: 'bg-emerald-500 text-white border-emerald-500' },
]

const TONES = {
  blue: 'bg-blue-500/12 text-blue-600 dark:text-blue-300',
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
  fuchsia: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300',
}

const asInput = value => (value === undefined || value === null || value === '' || !Number.isFinite(Number(value)) ? '' : String(value))

const asNumber = value => {
  const raw = String(value ?? '').trim()
  if (!raw) return undefined
  const n = Number(raw)
  return Number.isFinite(n) ? n : undefined
}

const asDays = value => (Array.isArray(value)
  ? [...new Set(value.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
  : [])

const NUMERIC_FIELDS = [
  { key: 'membershipFeeMonthly', label: 'شهریه ماهانه (تومان)', placeholder: '۰ = توافقی', min: 0, step: 1000, icon: 'creditCard', tone: 'blue' },
  { key: 'vipPackagePrice', label: 'پکیج VIP / اختصاصی (تومان)', placeholder: 'اختیاری', min: 0, step: 1000, icon: 'award', tone: 'amber' },
  { key: 'currentAttendance', label: 'حاضر در سالن (نفر)', placeholder: 'مثال: ۱۲', min: 0, step: 1, icon: 'users', tone: 'emerald' },
  { key: 'coachCount', label: 'تعداد مربیان مستقر', placeholder: 'مثال: ۳', min: 0, step: 1, icon: 'personCircle', tone: 'sky' },
  { key: 'activeClassesCount', label: 'کلاس‌های فعال', placeholder: 'مثال: ۵', min: 0, step: 1, icon: 'calendar', tone: 'fuchsia' },
  { key: 'rating', label: 'امتیاز در کاتالوگ (۰ تا ۵)', placeholder: 'مثال: ۴.۵', min: 0, max: 5, step: 0.1, icon: 'trophy', tone: 'amber' },
]

export function detailFromGym(gym) {
  const sessions = Array.isArray(gym?.sessions) && gym.sessions.length
    ? gym.sessions
      .filter(s => s && typeof s === 'object')
      .map(s => ({
        id: s.id,
        title: s.title || s.label || '',
        time: s.time || (s.start && s.end ? `${s.start} - ${s.end}` : ''),
        gender: ['women', 'men', 'general'].includes(s.gender)
          ? s.gender
          : (/بانو|زن|خانم/.test(s.title || s.label || '') ? 'women' : /آقا|مرد/.test(s.title || s.label || '') ? 'men' : 'general'),
        days: asDays(s.days),
        note: s.note || '',
        private: Boolean(s.private || s.isPrivate),
      }))
    : DEFAULT_SESSIONS

  return {
    membershipFeeMonthly: asInput(gym?.membershipFeeMonthly),
    vipPackagePrice: asInput(gym?.vipPackagePrice),
    rating: asInput(gym?.rating),
    currentAttendance: asInput(gym?.currentAttendance),
    coachCount: asInput(gym?.coachCount),
    activeClassesCount: asInput(gym?.activeClassesCount),
    sessions,
    closedOnWeekends: Boolean(gym?.closedOnWeekends),
    closedOnHolidays: Boolean(gym?.closedOnHolidays),
    hoursNote: gym?.hoursNote || '',
    privateBooking: Boolean(gym?.privateBooking || gym?.isPrivate || gym?.privateOnly),
    coaches: Array.isArray(gym?.coaches) ? gym.coaches.filter(Boolean).join('\n') : '',
  }
}

export function detailPayload(detail = {}) {
  const sessions = (Array.isArray(detail.sessions) ? detail.sessions : [])
    .map(s => ({
      ...(s?.id ? { id: s.id } : {}),
      title: String(s?.title || '').trim(),
      time: String(s?.time || '').trim(),
      gender: ['women', 'men', 'general'].includes(s?.gender) ? s.gender : 'general',
      days: asDays(s?.days),
      note: String(s?.note || '').trim().slice(0, 120),
      private: Boolean(s?.private),
    }))
    .filter(s => s.title || s.time)
    .slice(0, 12)

  const coaches = String(detail.coaches || '')
    .split(/[\n،,]+/)
    .map(name => name.trim())
    .filter(Boolean)
    .slice(0, 20)

  return {
    membershipFeeMonthly: asNumber(detail.membershipFeeMonthly),
    vipPackagePrice: asNumber(detail.vipPackagePrice),
    rating: asNumber(detail.rating),
    currentAttendance: asNumber(detail.currentAttendance),
    coachCount: asNumber(detail.coachCount),
    activeClassesCount: asNumber(detail.activeClassesCount),
    sessions,
    closedOnWeekends: Boolean(detail.closedOnWeekends),
    closedOnHolidays: Boolean(detail.closedOnHolidays),
    hoursNote: String(detail.hoursNote || '').trim().slice(0, 200),
    privateBooking: Boolean(detail.privateBooking),
    coaches,
  }
}

function Block({ icon, title, hint, tone = 'blue', children }) {
  return (
    <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 overflow-hidden">
      <div className="flex items-center gap-2.5 px-3.5 pt-3.5">
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
          <Icon name={icon} size={15} />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-black text-[var(--label)]">{title}</div>
          {hint && <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">{hint}</div>}
        </div>
      </div>
      <div className="p-3.5 space-y-2.5">{children}</div>
    </section>
  )
}

function ToggleRow({ checked, onChange, icon, title, hint, tone = 'blue' }) {
  const active = checked
    ? tone === 'amber'
      ? 'bg-amber-500/[0.08] border-amber-500/30'
      : 'bg-blue-500/[0.08] border-blue-500/30'
    : 'bg-[var(--surface-2)] border-[var(--sep)]'
  const knob = checked
    ? tone === 'amber' ? 'bg-amber-500' : 'bg-blue-500'
    : 'bg-[var(--surface-3)]'
  const iconTone = checked
    ? tone === 'amber'
      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
      : 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
    : 'bg-[var(--surface-3)] text-[var(--label-3)]'

  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-start transition-colors cursor-pointer ${active}`}
    >
      <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon name={icon} size={13} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[11px] font-black text-[var(--label)]">{title}</span>
        {hint && <span className="block text-[9.5px] font-medium text-[var(--label-3)] mt-0.5">{hint}</span>}
      </span>
      <span className={`relative w-8 h-4 rounded-full shrink-0 transition-colors ${knob}`}>
        <span
          className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all"
          style={{ insetInlineStart: checked ? '18px' : '2px' }}
        />
      </span>
    </button>
  )
}

export default function GymDetailsFields({ values, onChange }) {
  const patch = next => onChange({ ...values, ...next })
  const sessions = Array.isArray(values.sessions) ? values.sessions : []

  const patchSession = (index, next) => {
    patch({ sessions: sessions.map((s, i) => (i === index ? { ...s, ...next } : s)) })
  }
  const toggleDay = (index, dayId) => {
    const session = sessions[index]
    const days = session.days.includes(dayId)
      ? session.days.filter(d => d !== dayId)
      : [...session.days, dayId].sort((a, b) => a - b)
    patchSession(index, { days })
  }

  const addSession = () => patch({ sessions: [...sessions, { title: '', time: '', gender: 'general', days: [], note: '', private: false }] })
  const removeSession = index => patch({ sessions: sessions.filter((_, i) => i !== index) })

  return (
    <div className="space-y-3">
      <Block
        icon="chartBar"
        title="جزئیات و آمار باشگاه"
        hint="همین مقادیر در کارت و پروفایل عمومی باشگاه نمایش داده می‌شود."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {NUMERIC_FIELDS.map(field => (
            <div key={field.key}>
              <label className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                <span className={`w-5 h-5 rounded-md flex items-center justify-center ${TONES[field.tone]}`}>
                  <Icon name={field.icon} size={10} />
                </span>
                {field.label}
              </label>
              <input
                type="number"
                inputMode="decimal"
                min={field.min}
                max={field.max}
                step={field.step}
                value={values[field.key] ?? ''}
                onChange={e => patch({ [field.key]: e.target.value })}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none ltr-text focus:border-blue-500/50 transition-colors"
              />
            </div>
          ))}
        </div>
      </Block>

      <Block
        icon="clock"
        title="سانس‌ها، روزها و تعطیلی‌ها"
        hint="جنسیت، روزهای هفته و سانس اختصاصی هر برنامه را اینجا مشخص کنید."
        tone="sky"
      >
        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)] p-3 text-center text-[10.5px] font-medium text-[var(--label-3)]">
            سانسی ثبت نشده است؛ در پروفایل پیام «برنامه ثبت نشده» نمایش داده می‌شود.
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, index) => (
              <div
                key={session.id || index}
                className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1 flex-wrap">
                    {GENDER_OPTIONS.map(option => {
                      const active = (session.gender || 'general') === option.key
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => patchSession(index, { gender: option.key })}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                            active ? option.active : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                          }`}
                        >
                          <Icon name={option.icon} size={9} />
                          {option.label}
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => patchSession(index, { private: !session.private })}
                      aria-pressed={Boolean(session.private)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                        session.private
                          ? 'bg-amber-500 text-stone-950 border-amber-500'
                          : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name="award" size={9} />
                      اختصاصی
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSession(index)}
                      aria-label="حذف سانس"
                      className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)] hover:border-rose-500/40 cursor-pointer"
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                  <input
                    type="text"
                    value={session.title || ''}
                    onChange={e => patchSession(index, { title: e.target.value })}
                    placeholder="عنوان سانس (مثال: صبح)"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                  />
                  <input
                    type="text"
                    value={session.time || ''}
                    onChange={e => patchSession(index, { time: e.target.value })}
                    placeholder="۰۸:۰۰ الی ۱۳:۳۰"
                    className="w-full sm:w-40 px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[9.5px] font-bold text-[var(--label-3)]">روزها:</span>
                  {WEEK.map(day => {
                    const active = session.days.includes(day.id)
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => toggleDay(index, day.id)}
                        aria-pressed={active}
                        aria-label={day.name}
                        title={day.name}
                        className={`w-6 h-6 rounded-lg border text-[9.5px] font-black transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'bg-[var(--surface-2)] text-[var(--label-3)] border-[var(--sep)] hover:text-[var(--label-2)]'
                        }`}
                      >
                        {day.short}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => patchSession(index, { days: WEEK.map(d => d.id) })}
                    className="ms-0.5 px-2 py-1 rounded-lg text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-500/10 hover:bg-blue-500/15 cursor-pointer"
                  >
                    هر روز
                  </button>
                </div>

                <input
                  type="text"
                  value={session.note || ''}
                  onChange={e => patchSession(index, { note: e.target.value })}
                  placeholder="یادداشت سانس (مثال: کلاس ایروبیک ساعت ۱۰:۳۰)"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addSession}
          disabled={sessions.length >= 12}
          className="w-full py-2 rounded-xl text-[11px] font-black border border-dashed border-blue-500/35 bg-blue-500/[0.06] text-blue-600 dark:text-blue-300 hover:bg-blue-500/10 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1"
        >
          <Icon name="plus" size={12} />
          افزودن سانس
        </button>

        <div className="pt-1 space-y-1.5">
          <ToggleRow
            checked={Boolean(values.closedOnWeekends)}
            onChange={v => patch({ closedOnWeekends: v })}
            icon="calendar"
            title="جمعه‌ها تعطیل است"
            hint="در نمای هفته، جمعه با برچسب تعطیل نمایش داده می‌شود."
          />
          <ToggleRow
            checked={Boolean(values.closedOnHolidays)}
            onChange={v => patch({ closedOnHolidays: v })}
            icon="info"
            title="در تعطیلات رسمی تعطیل است"
            hint="در پروفایل به‌عنوان هشدار تعطیلات نشان داده می‌شود."
          />
          <ToggleRow
            checked={Boolean(values.privateBooking)}
            onChange={v => patch({ privateBooking: v })}
            icon="award"
            title="باشگاه اختصاصی / رزرو خصوصی"
            hint="برچسب «باشگاه اختصاصی» روی پروفایل فعال می‌شود."
            tone="amber"
          />
        </div>

        <div>
          <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">یادداشت ساعات کاری</label>
          <textarea
            value={values.hoursNote || ''}
            onChange={e => patch({ hoursNote: e.target.value })}
            rows={2}
            placeholder="مثال: در تعطیلات رسمی سالن بسته است؛ برای سانس فوق‌برنامه تماس بگیرید."
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
          />
        </div>
      </Block>

      <Block icon="personCircle" title="مربیان مستقر" hint="هر نام در یک خط؛ در پروفایل به‌عنوان مربی تأییدشده نمایش داده می‌شود.">
        <textarea
          value={values.coaches || ''}
          onChange={e => patch({ coaches: e.target.value })}
          rows={3}
          placeholder={'مربی علی امینی\nمربی مریم رضایی'}
          className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
        />
      </Block>
    </div>
  )
}
