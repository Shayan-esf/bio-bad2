import { CardHeader } from '@shared/ui'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  solarNextSession,
  solarStats,
} from '../lib/solar-model.js'

const n = value => toPersianDigits(value)

function ProgressRing({ value, size = 80, stroke = 7, label, footer }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke="currentColor"
          className="text-black/10 dark:text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          className="text-amber-500 dark:text-amber-400 motion-safe:transition-[stroke-dashoffset]"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (circumference * clamped) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-[18px] font-black tabular-nums text-amber-600 dark:text-amber-400">
          {label}
        </span>
        {footer && (
          <span className="mt-1 text-[9.5px] font-bold text-[var(--label-3)]">
            {footer}
          </span>
        )}
      </div>
    </div>
  )
}

// The Today card is a focused two-column glance: monthly package usage, week quota status,
// and quick session logging. Heavy management (history, packages, skin quizzes) lives on /solar.
export default function SolarTodayCard({
  S,
  isFa = true,
  today = todayISO(),
  onOpen = null,
}) {
  const stats = solarStats(S, today)
  const next = solarNextSession(S, today)

  const nextLabel = isFa
    ? next.status === 'done'
      ? 'جلسه امروز ثبت شد'
      : next.status === 'weekDone'
        ? `این هفته ${n(next.weekVisits)} از ${n(next.perWeek)} جلسه؛ تکمیل`
        : `این هفته ${n(next.weekVisits)} از ${n(next.perWeek)} جلسه؛ ${n(next.remaining)} جلسه مانده`
    : next.status === 'done'
      ? 'Today’s session is logged'
      : next.status === 'weekDone'
        ? `${next.weekVisits} of ${next.perWeek} this week — complete`
        : `${next.weekVisits} of ${next.perWeek} this week — ${next.remaining} left`

  return (
    <div
      className="card amber w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 relative overflow-hidden transition-all active:scale-[0.995]"
      data-tone="amber"
    >
      {/* Ambient background light */}
      <div
        aria-hidden="true"
        className="card-decor rounded-full bg-amber-500"
        style={{
          width: 150,
          height: 150,
          insetInlineEnd: -55,
          top: -65,
          opacity: 0.12,
          filter: 'blur(26px)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Header Row */}
      <CardHeader
        title={isFa ? 'سولار و لوسیون' : 'Solarium & Lotion'}
        subtitle={isFa
          ? `${stats.package.label} · ${n(stats.perWeek)} جلسه در هفته`
          : `${stats.package.label} · ${stats.perWeek} sessions/wk`}
        icon="sun"
        tone="amber"
        openLabel={onOpen ? (isFa ? 'جلسه‌ها و جزئیات پکیج' : 'Sessions and package details') : undefined}
        onOpen={onOpen || undefined}
        showOpen={Boolean(onOpen)}
      />

      {/* Two-column hero glance (modeled after FastingTodayCard) */}
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-amber-500/[0.07] p-3">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-[var(--label-3)] truncate">
            {isFa ? 'وضعیت پکیج این ماه:' : 'Monthly package status:'}
          </div>
          <div className="mt-1 text-[24px] font-black tabular-nums tracking-tight leading-none text-[var(--label)]">
            {n(stats.monthVisits)}{' '}
            <span className="text-[13.5px] font-bold text-[var(--label-2)]">
              {isFa ? `از ${n(stats.package.sessions)} جلسه` : `of ${stats.package.sessions} sessions`}
            </span>
          </div>

        </div>

        {/* Circular Progress Ring */}
        <ProgressRing
          value={stats.usedPercent}
          label={`${n(stats.usedPercent)}٪`}
          footer={isFa ? 'مصرف شده' : 'Used'}
        />
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[var(--label-2)]">{nextLabel}</p>

    </div>
  )
}
