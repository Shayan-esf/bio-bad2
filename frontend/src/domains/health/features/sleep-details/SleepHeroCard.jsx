import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDurationFa, formatDuration } from '../../lib/sleep/sleep-model.js'
import SleepDurationClockCard from './SleepDurationClockCard.jsx'

export default function SleepHeroCard({
  hasData,
  source = 'none', // 'wearable' | 'manual' | 'sample' | 'none'
  providerName = 'Health Connect',
  isConnected = false,
  syncing = false,
  durationMinutes = 0,
  needMinutes = 480,
  napMinutes = 0,
  sleepScore = null,
  sleepEfficiency = null,
  bedTime = '--:--',
  wakeTime = '--:--',
  compact = false,
  onOpenLog,
  onManualSync,
  onOpenConnect,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const dur = Math.max(0, Math.round(durationMinutes || 0))
  const target = Math.max(360, Math.round(needMinutes || 480))
  const pct = hasData ? Math.min(100, Math.round((dur / target) * 100)) : 0

  const sourceLabel = source === 'wearable'
    ? (isFa ? `تله‌متری ${providerName}` : `${providerName} Telemetry`)
    : source === 'sample'
      ? (isFa ? 'داده نمونه سنسور' : 'Sample Telemetry')
      : source === 'manual'
        ? (isFa ? 'ثبت خوداظهاری' : 'Self-Report')
        : (isFa ? 'ثبت نشده' : 'Not logged')

  const scoreToneClass = sleepScore == null
    ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300'
    : sleepScore >= 85
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
      : sleepScore >= 70
        ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'

  // Compact mode for Trends & Settings tabs
  if (compact) {
    return (
      <section className="card purple mb-4 p-4" data-tone="purple">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="moon" tone="purple" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="m-0 truncate text-base font-black text-[var(--label)]">
                {isFa ? 'پنجرهٔ خواب و ریکاوری' : 'Sleep & Recovery Window'}
              </h2>
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${scoreToneClass}`}>
                {hasData && sleepScore != null
                  ? (isFa ? `امتیاز ${toPersianDigits(sleepScore)}٪` : `Score ${sleepScore}%`)
                  : sourceLabel}
              </span>
            </div>
            <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-2)]">
              {hasData
                ? (isFa
                    ? `${sourceLabel} · ${toPersianDigits(bedTime)} تا ${toPersianDigits(wakeTime)}`
                    : `${sourceLabel} · ${bedTime} – ${wakeTime}`)
                : (isFa
                    ? `نیاز خواب امروز: ${formatDurationFa(target)}`
                    : `Today's sleep need: ${formatDuration(target)}`)}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-purple-500/[0.08] px-3 py-2 text-xs text-[var(--label-2)]">
          <span className="truncate font-semibold">
            {hasData
              ? (isFa ? `از هدف ${formatDurationFa(target)}` : `of ${formatDuration(target)} target`)
              : (isFa ? 'خواب این روز هنوز ثبت نشده' : 'No sleep logged for this day')}
          </span>
          <strong className="shrink-0 font-black tabular-nums text-purple-700 dark:text-purple-300">
            {hasData
              ? (isFa ? formatDurationFa(dur) : formatDuration(dur))
              : (isFa ? '—' : '—')}
          </strong>
        </div>
      </section>
    )
  }

  // Expanded Hero on Today tab — when data exists
  if (hasData) {
    return (
      <div className="mb-4">
        <SleepDurationClockCard
          bedTime={bedTime}
          wakeTime={wakeTime}
          durationMinutes={dur}
          score={sleepScore}
          efficiency={sleepEfficiency}
          onOpenLog={onOpenLog}
        />

        {/* Source & Quick Action Strip directly beneath the radial dial */}
        <div className="-mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-500/15 bg-purple-500/[0.06] px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`h-2 w-2 shrink-0 rounded-full ${source === 'wearable' ? 'bg-emerald-500' : 'bg-purple-500'}`} />
            <span className="truncate text-[11.5px] font-bold text-[var(--label-2)]">
              {sourceLabel}
              {napMinutes > 0 && (
                <span className="text-purple-600 dark:text-purple-300">
                  {' · '}{isFa ? `+${toPersianDigits(napMinutes)} د چرت` : `+${napMinutes}m nap`}
                </span>
              )}
              {' · '}
              {isFa ? `${toPersianDigits(pct)}٪ هدف` : `${pct}% goal`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLog}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-1.5 text-[11.5px] font-black text-white shadow-xs transition-colors hover:bg-purple-700 active:scale-[0.98]"
            >
              <Icon name="pencil" size={12} />
              <span>{source === 'manual' ? (isFa ? 'ویرایش خواب' : 'Edit Sleep') : (isFa ? 'ثبت / تکمیل' : 'Log / Edit')}</span>
            </button>

            {isConnected && (
              <button
                type="button"
                onClick={onManualSync}
                disabled={syncing}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-black/5 bg-[var(--surface-2)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] disabled:opacity-50 dark:border-white/10"
                aria-label={isFa ? 'همگام‌سازی ساعت' : 'Sync wearable'}
              >
                <Icon name="refresh" size={13} className={syncing ? 'animate-spin' : ''} />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Expanded Empty State Hero on Today tab — actionable for BOTH manual & smartwatch users
  return (
    <section className="card purple mb-4 p-4 sm:p-5" data-tone="purple">
      <div className="flex items-start gap-3">
        <CardIcon name="moon" tone="purple" size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="m-0 text-base font-black text-[var(--label)]">
              {isFa ? 'خواب این روز هنوز ثبت نشده' : 'No sleep logged for this day'}
            </h2>
          </div>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
            {isFa
              ? `نیاز خواب پیشنهادی امروز بر اساس بار تمرین شما ${formatDurationFa(target)} است. می‌توانید در ۱۰ ثانیه دستی ثبت کنید یا ساعت هوشمندتان را متصل کنید.`
              : `Your strain-adaptive sleep target is ${formatDuration(target)}. Log manually in 10 seconds or connect your wearable.`}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-black/5 pt-3.5 sm:grid-cols-2 dark:border-white/10">
        <button
          type="button"
          onClick={onOpenLog}
          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-purple-600 px-3.5 py-2.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-purple-700 active:scale-[0.98]"
        >
          <Icon name="plus" size={15} />
          <span>{isFa ? 'ثبت خواب دیشب' : 'Log Last Night’s Sleep'}</span>
        </button>

        {isConnected ? (
          <button
            type="button"
            onClick={onManualSync}
            disabled={syncing}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3.5 py-2.5 text-xs font-black text-purple-700 transition-colors hover:bg-purple-500/15 disabled:opacity-50 dark:text-purple-300"
          >
            <Icon name="refresh" size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{isFa ? `همگام‌سازی ${providerName}` : `Sync ${providerName}`}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenConnect}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3.5 py-2.5 text-xs font-black text-purple-700 transition-colors hover:bg-purple-500/15 dark:text-purple-300"
          >
            <Icon name="sensors" size={15} />
            <span>{isFa ? `اتصال ${providerName}` : `Connect ${providerName}`}</span>
          </button>
        )}
      </div>
    </section>
  )
}
