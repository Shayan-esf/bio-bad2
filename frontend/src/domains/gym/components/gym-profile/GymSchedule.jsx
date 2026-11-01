import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { normalizeGymSessions } from '../../lib/gym-profile-sessions.js'
import { WEEK_DAYS, GENDERS, DAY_STATE_LABEL } from '../../lib/gym-schedule-meta.js'
import { Section } from './Section.jsx'

/* ---------- schedule: today's state, closed days, gender tabs, holiday notice ---------- */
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
                            خصوصی VIP
                          </span>
                        )}
                        {session.tuitionTier && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/20">
                            <Icon name="creditCard" size={10} />
                            {session.tuitionTier}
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
