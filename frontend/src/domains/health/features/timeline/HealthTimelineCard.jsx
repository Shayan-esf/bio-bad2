import { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
} from '../../components/HealthCardPrimitives.jsx'

const COLLAPSED_COUNT = 3

const EVENT_META = {
  sleep: { icon: 'moon', color: '#7131F5', bg: 'rgba(113, 49, 245, 0.08)' },
  workout: { icon: 'dumbbell', color: '#2F6BE0', bg: 'rgba(47, 107, 224, 0.08)' },
  walk: { icon: 'steps', color: '#23A26D', bg: 'rgba(35, 162, 109, 0.08)' },
  calories: { icon: 'flame', color: '#E8A400', bg: 'rgba(232, 164, 0, 0.09)' },
  heart: { icon: 'heart', color: '#FF4B50', bg: 'rgba(255, 75, 80, 0.08)' },
  oxygen: { icon: 'drop', color: '#41B0F1', bg: 'rgba(65, 176, 241, 0.09)' },
  temperature: { icon: 'thermometer', color: '#FFB83B', bg: 'rgba(255, 184, 59, 0.10)' },
  pressure: { icon: 'activity', color: '#6366F1', bg: 'rgba(99, 102, 241, 0.08)' },
  weight: { icon: 'scale', color: '#10B981', bg: 'rgba(16, 185, 129, 0.08)' },
  stress: { icon: 'bolt', color: '#E5484D', bg: 'rgba(229, 72, 77, 0.08)' },
}

function formatClock(ts, isFa) {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const raw = `${hh}:${mm}`
  return isFa ? toPersianDigits(raw) : raw
}

function formatRelative(ts, now, isFa) {
  const diffMin = Math.max(0, Math.floor((now - ts) / 60000))
  if (diffMin < 2) return isFa ? 'همین حالا' : 'Just now'
  if (diffMin < 60) {
    return isFa ? `${toPersianDigits(diffMin)} دقیقه پیش` : `${diffMin}m ago`
  }
  const hrs = Math.floor(diffMin / 60)
  if (hrs < 24) {
    return isFa ? `${toPersianDigits(hrs)} ساعت پیش` : `${hrs}h ago`
  }
  return isFa ? 'دیروز' : 'Yesterday'
}

export default function HealthTimelineCard({
  events = [],
  loading = false,
  onRefresh,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [expanded, setExpanded] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  const sortedEvents = useMemo(() => {
    return [...events]
      .filter((ev) => ev && ev.at && ev.at <= now + 60_000)
      .sort((a, b) => b.at - a.at)
  }, [events, now])

  const visible = expanded ? sortedEvents : sortedEvents.slice(0, COLLAPSED_COUNT)
  const hiddenCount = Math.max(0, sortedEvents.length - visible.length)

  return (
    <HealthCardShell
      variant="oxygen"
      toneClass="blue"
      dataTone="blue"
      className="health-timeline-card"
    >
      <HealthCardHeader
        title={isFa ? 'رویدادهای امروز' : "Today's Events"}
        icon="clock"
        iconColor="#2F6BE0"
        showOpen={false}
        trailing={
          onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label={isFa ? 'به‌روزرسانی رویدادها' : 'Refresh events'}
              title={isFa ? 'به‌روزرسانی رویدادها' : 'Refresh events'}
              className="health-back-circle"
            >
              <Icon
                name="reset"
                size={14}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          ) : null
        }
      />

      {loading && sortedEvents.length === 0 ? (
        <div className="mt-4 space-y-3" role="status">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-7 h-7 rounded-full bg-slate-200/70 dark:bg-white/10 shrink-0" />
              <div className="flex-1 h-10 rounded-xl bg-slate-100/80 dark:bg-white/[0.05]" />
            </div>
          ))}
        </div>
      ) : sortedEvents.length === 0 ? (
        <div className="mt-4 rounded-[16px] bg-[#F7F7F9] dark:bg-white/[0.04] border border-black/[0.03] dark:border-white/[0.06] px-4 py-4 flex items-center gap-3 text-start">
          <span className="w-9 h-9 rounded-[12px] bg-[#2F6BE0]/10 text-[#2F6BE0] dark:text-sky-400 flex items-center justify-center shrink-0">
            <Icon name="clock" size={18} />
          </span>
          <p className="m-0 text-[12px] font-medium leading-[1.6] text-[#6B7280] dark:text-slate-400">
            {isFa
              ? 'هنوز رویداد مهمی برای امروز ثبت نشده است. با ثبت تمرین، خواب، وعده غذایی یا همگام‌سازی ساعت، رویدادها اینجا نمایش داده می‌شوند.'
              : 'No significant events recorded for today yet. Workouts, sleep, meals, and notable vitals will appear here.'}
          </p>
        </div>
      ) : (
        <div className="mt-4">
          {visible.map((ev, index) => {
            const meta = EVENT_META[ev.kind] || EVENT_META.workout
            const isLast = index === visible.length - 1
            const title = isFa ? (ev.titleFa || ev.titleEn) : (ev.titleEn || ev.titleFa)
            const facts = isFa ? (ev.factsFa || []) : (ev.factsEn || ev.factsFa || [])

            return (
              <div
                key={ev.id || `${ev.kind}-${ev.at}-${index}`}
                className="flex items-stretch gap-3"
              >
                {/* Vertical timeline icon & fading rail */}
                <div className="w-7 flex flex-col items-center shrink-0">
                  <span
                    className="w-7 h-7 flex items-center justify-center shrink-0"
                    style={{ color: meta.color }}
                    aria-hidden="true"
                  >
                    <Icon name={meta.icon} size={19} />
                  </span>
                  {!isLast && (
                    <span
                      className="w-[2px] flex-1 my-1 rounded-full"
                      style={{
                        background: `linear-gradient(to bottom, ${meta.color}4D, rgba(226,232,240,0.6))`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Event content */}
                <div className={`flex-1 min-w-0 ${isLast ? 'pb-0.5' : 'pb-4'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-bold text-[#0A090A] dark:text-slate-100 leading-snug break-words">
                      {title}
                    </span>

                    <div className="flex flex-col items-end shrink-0 tabular-nums">
                      <span
                        className="text-[11px] font-extrabold leading-tight"
                        style={{ color: meta.color }}
                      >
                        {formatClock(ev.at, isFa)}
                      </span>
                      <span className="text-[12px] font-medium text-[var(--hc-muted)] leading-tight mt-0.5">
                        {formatRelative(ev.at, now, isFa)}
                      </span>
                    </div>
                  </div>

                  {facts.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {facts.map((fact, fIdx) => (
                        <span
                          key={fIdx}
                          className="inline-flex items-center px-2.5 py-1 rounded-[9px] text-[12px] font-bold"
                          style={{
                            backgroundColor: meta.bg,
                            color: meta.color,
                          }}
                        >
                          {fact}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {(hiddenCount > 0 || expanded) && (
            <div className="mt-3.5 w-full">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-[12px] bg-[var(--surface-3)] hover:bg-[var(--surface-2)] text-[var(--label)] [border:var(--card-border)] shadow-none flex items-center justify-center gap-1.5 text-[12.5px] font-bold cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.95]"
              >
                <span>
                  {expanded
                    ? isFa ? 'مشاهده کمتر' : 'Show less'
                    : isFa
                      ? `مشاهده ${toPersianDigits(hiddenCount)} رویداد بیشتر`
                      : `Show ${hiddenCount} more`}
                </span>
                <Icon
                  name="chevronDown"
                  size={15}
                  className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
        </div>
      )}
    </HealthCardShell>
  )
}
