import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  NAP_PRESETS,
  SLEEP_FACTORS,
  SLEEP_QUALITY_OPTIONS,
  formatDurationFa,
  formatDuration,
} from '../../lib/sleep/sleep-model.js'
import SleepStagesTimelineChart from './SleepStagesTimelineChart.jsx'
import SleepMetricGrid from './SleepMetricGrid.jsx'
import NightBodySignalsCard from './NightBodySignalsCard.jsx'
import HealthConnectReadings from '../../components/HealthConnectReadings.jsx'

const QUICK_SLEEP_PRESETS = [
  { minutes: 390, labelFa: '۶.۵ ساعت', labelEn: '6.5h', bedTime: '00:30', wakeTime: '07:00' },
  { minutes: 420, labelFa: '۷ ساعت', labelEn: '7h', bedTime: '00:00', wakeTime: '07:00' },
  { minutes: 450, labelFa: '۷.۵ ساعت', labelEn: '7.5h', bedTime: '23:30', wakeTime: '07:00' },
  { minutes: 480, labelFa: '۸ ساعت', labelEn: '8h', bedTime: '23:30', wakeTime: '07:30' },
  { minutes: 510, labelFa: '۸.۵ ساعت', labelEn: '8.5h', bedTime: '23:00', wakeTime: '07:30' },
]

export default function SleepTodayTab({
  S,
  currentIso,
  setCurrentIso,
  effectiveMode,
  sleepData,
  manualEntry,
  needInfo,
  recordsData,
  onSelectMetric,
  onAddNap,
  onQuickLogSleep,
  onUpdateSleepQuality,
  onToggleSleepFactor,
  onOpenLog,
  onOpenTrends,
  onOpenSettings,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const {
    hasData,
    durationMinutes,
    sleepEfficiency,
    deepMinutes,
    remMinutes,
    lightMinutes,
    awakeMinutes,
    bedTime,
    wakeTime,
    restingBpm,
    hrvMs,
    spo2,
    sleepBpm,
    respiratoryRate,
    stages,
  } = sleepData

  const hasWearableStages = hasData && (
    effectiveMode === 'sample' ||
    Boolean(stages?.some(stage => ['deep', 'light', 'rem', 'awake'].includes(stage.stage)))
  )

  const hasLiveVitals = effectiveMode === 'live' && hasData && (
    restingBpm != null || hrvMs != null || spo2 != null || sleepBpm != null || respiratoryRate != null
  )

  const selectedFactors = manualEntry?.factors || []
  const currentQuality = manualEntry?.recorded ? manualEntry.quality : null

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Interactive 7-Day Date Strip */}
      <DateStrip
        selectedIso={currentIso}
        onSelectIso={setCurrentIso}
        S={S}
        tone="purple"
        icon="moon"
        title={isFa ? 'تقویم خواب' : 'Sleep Calendar'}
      />

      {/* 2. Self-Report Quick Sleep Check-in, Quality & Environmental Factors */}
      <section className="card purple p-4" data-tone="purple">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CardIcon name="pencil" tone="purple" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'خوداظهاری سریع خواب و کیفیت شبانه' : 'Quick Sleep Self-Report'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {manualEntry?.recorded
                  ? (isFa
                      ? `ثبت‌شده: ${formatDurationFa(manualEntry.mainMinutes)} (${toPersianDigits(manualEntry.bedTime)} تا ${toPersianDigits(manualEntry.wakeTime)})`
                      : `Logged: ${formatDuration(manualEntry.mainMinutes)} (${manualEntry.bedTime}–${manualEntry.wakeTime})`)
                  : (isFa ? 'با یک لمس مدت خواب، کیفیت و عوامل دیشب را ثبت کن' : 'One-tap log for duration, quality & factors')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLog}
            className="min-h-9 shrink-0 cursor-pointer rounded-xl bg-purple-600 px-3 text-[11px] font-black text-white shadow-xs transition-colors hover:bg-purple-700"
          >
            {manualEntry?.recorded ? (isFa ? 'ویرایش ساعت' : 'Edit Time') : (isFa ? 'ثبت دقیق' : 'Full Log')}
          </button>
        </div>

        {/* One-tap Duration Presets */}
        <div className="mb-3">
          <div className="mb-1.5 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'ثبت سریع مدت خواب دیشب:' : 'Quick log duration:'}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {QUICK_SLEEP_PRESETS.map(p => {
              const active = manualEntry?.recorded && Math.abs((manualEntry.mainMinutes || 0) - p.minutes) <= 10
              return (
                <button
                  key={p.minutes}
                  type="button"
                  onClick={() => onQuickLogSleep?.(p)}
                  className={`flex min-h-10 cursor-pointer items-center justify-center rounded-xl border px-1 text-[11px] font-black tabular-nums transition-colors ${
                    active
                      ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                      : 'border-black/5 bg-purple-500/[0.06] text-purple-700 hover:bg-purple-500/15 dark:border-white/5 dark:text-purple-300'
                  }`}
                >
                  {isFa ? p.labelFa.replace(' ساعت', ' س') : p.labelEn}
                </button>
              )
            })}
          </div>
        </div>

        {/* Perceived Sleep Quality */}
        <div className="mb-3">
          <div className="mb-1.5 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'احساس کیفیت و عمق خواب:' : 'Perceived quality:'}
          </div>
          <div className="grid grid-cols-5 gap-1">
            {SLEEP_QUALITY_OPTIONS.map(opt => {
              const active = currentQuality === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSleepQuality?.(opt.id)}
                  className={`flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center transition-colors ${
                    active
                      ? 'border-purple-600 bg-purple-600/15 text-purple-700 dark:text-purple-300'
                      : 'border-black/5 bg-black/[0.025] text-[var(--label-2)] hover:text-[var(--label)] dark:border-white/5 dark:bg-white/[0.04]'
                  }`}
                >
                  <span className="text-[11px] leading-none">{'★'.repeat(opt.stars)}</span>
                  <span className="max-w-full truncate text-[9.5px] font-bold">
                    {isFa ? opt.labelFa.split(' ')[0] : opt.labelEn.split(' ')[0]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Sleep Hygiene & Environmental Factors (direct toggle) */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'عوامل مؤثر و بهداشت خواب دیشب:' : 'Sleep hygiene & factors:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SLEEP_FACTORS.map(fac => {
              const active = selectedFactors.includes(fac.id)
              return (
                <button
                  key={fac.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleSleepFactor?.(fac.id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                    active
                      ? fac.positive
                        ? 'border-purple-600 bg-purple-600 text-white'
                        : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'border-black/5 bg-black/[0.03] text-[var(--label-2)] hover:border-purple-500/40 dark:border-white/5 dark:bg-white/[0.04]'
                  }`}
                >
                  <Icon name={fac.icon} size={11} />
                  <span>{isFa ? fac.labelFa : fac.labelEn}</span>
                </button>
              )
            })}
          </div>
        </div>

        {manualEntry?.notes && (
          <p className="mb-0 mt-3 rounded-xl bg-purple-500/[0.06] p-2.5 text-xs leading-relaxed text-[var(--label-2)]">
            {manualEntry.notes}
          </p>
        )}
      </section>

      {/* 3. Quick Recovery Nap Bar */}
      <section className="card purple p-4" data-tone="purple">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CardIcon name="bolt" tone="purple" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'چرت ریکاوری سریع (Nap)' : 'Quick Recovery Nap'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {manualEntry?.napMinutes > 0
                  ? (isFa
                      ? `امروز ${toPersianDigits(manualEntry.napMinutes)} دقیقه چرت ثبت شده`
                      : `${manualEntry.napMinutes}m nap logged today`)
                  : (isFa ? 'جبران سریع کسری خواب و بازیابی هوشیاری' : 'Boost alertness & recover sleep debt')}
              </p>
            </div>
          </div>
          {manualEntry?.napMinutes > 0 && (
            <span className="shrink-0 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-black text-purple-700 dark:text-purple-300 tabular-nums">
              +{toPersianDigits(manualEntry.napMinutes)} {isFa ? 'دقیقه' : 'm'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {NAP_PRESETS.map(preset => (
            <button
              key={preset.minutes}
              type="button"
              onClick={() => onAddNap?.(preset.minutes)}
              className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-black/5 bg-purple-500/[0.06] px-2 py-2 text-center transition-colors hover:bg-purple-500/15 active:scale-[0.98] dark:border-white/5"
            >
              <span className="text-xs font-black text-purple-700 dark:text-purple-300 tabular-nums">
                +{isFa ? toPersianDigits(preset.minutes) : preset.minutes} {isFa ? 'د' : 'm'}
              </span>
              <span className="max-w-full truncate text-[10px] font-bold text-[var(--label-2)]">
                {isFa ? preset.labelFa.split(' ')[1] || preset.labelFa.split(' ')[0] : preset.labelEn.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Strain-Adaptive Sleep Need Breakdown */}
      {needInfo && (
        <section className="card purple p-4" data-tone="purple">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CardIcon name="sparkles" tone="purple" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-[var(--label)]">
                  {isFa ? 'نیاز خواب هوشمند امروز' : 'Strain-Adaptive Sleep Need'}
                </h3>
                <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                  {isFa ? 'محاسبه‌شده بر اساس تمرین دیروز و بدهی خواب' : 'Adjusted for workout load & sleep debt'}
                </p>
              </div>
            </div>
            <strong className="shrink-0 rounded-xl bg-purple-500/10 px-2.5 py-1 text-xs font-black text-purple-700 dark:text-purple-300 tabular-nums">
              {isFa ? formatDurationFa(needInfo.needMinutes) : formatDuration(needInfo.needMinutes)}
            </strong>
          </div>

          <ul className="m-0 list-none space-y-1.5 p-0">
            {(needInfo.reasons || []).map((reason, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-2 rounded-xl bg-black/[0.03] px-3 py-2 text-xs dark:bg-white/[0.04]"
              >
                <span className="font-semibold text-[var(--label)]">{reason.labelFa}</span>
                <span className="shrink-0 font-black tabular-nums text-purple-600 dark:text-purple-300">
                  {idx === 0
                    ? (isFa ? formatDurationFa(reason.extraMins) : formatDuration(reason.extraMins))
                    : (isFa ? `+${toPersianDigits(reason.extraMins)} د` : `+${reason.extraMins}m`)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5 text-[11px] dark:border-white/5">
            <span className="text-[var(--label-2)]">
              {isFa ? 'می‌خواهید هدف پایه یا ساعت خواب را تغییر دهید؟' : 'Want to adjust your sleep target?'}
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="cursor-pointer font-black text-purple-600 hover:underline dark:text-purple-400"
            >
              {isFa ? 'تنظیمات خواب' : 'Sleep Settings'}
            </button>
          </div>
        </section>
      )}

      {/* 5. 4-Track Polysomnography Hypnogram Timeline (only when wearable stages exist) */}
      {hasWearableStages && (
        <SleepStagesTimelineChart
          bedTime={bedTime}
          wakeTime={wakeTime}
          rawStages={effectiveMode === 'sample' ? null : stages ?? []}
          totalDurationMinutes={durationMinutes ?? 0}
          deepMinutes={deepMinutes}
          remMinutes={remMinutes}
          lightMinutes={lightMinutes}
          awakeMinutes={awakeMinutes}
          hasData={hasWearableStages}
        />
      )}

      {/* 6. 6 Core Sleep Hub Metrics (when data exists) */}
      {hasData && (
        <SleepMetricGrid
          durationMinutes={durationMinutes ?? 0}
          targetMinutes={needInfo?.needMinutes || 480}
          efficiency={sleepEfficiency || 0}
          deepMinutes={deepMinutes}
          remMinutes={remMinutes}
          lightMinutes={lightMinutes}
          awakeMinutes={awakeMinutes}
          hasData={hasData}
          onSelectMetric={onSelectMetric}
        />
      )}

      {/* 7. Night Body Signals (Sample rich card OR Live Vitals Grid) */}
      {effectiveMode === 'sample' && (
        <NightBodySignalsCard
          bedTime={bedTime}
          wakeTime={wakeTime}
          restingBpm={restingBpm || 56}
          hrvMs={hrvMs || 68}
          spo2={spo2 || 98}
          hasData={hasData}
        />
      )}

      {hasLiveVitals && (
        <section className="card purple p-4" data-tone="purple">
          <div className="mb-3 flex items-center gap-2">
            <CardIcon name="heart" tone="purple" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'سیگنال‌های حیاتی در زمان خواب' : 'Vitals During Sleep'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {isFa ? 'اندازه‌گیری‌های سنسور ساعت هوشمند در طول شب' : 'Overnight wearable biometric readings'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {restingBpm != null && (
              <VitalTile label={isFa ? 'ضربان استراحت' : 'Resting HR'} value={`${toPersianDigits(restingBpm)} bpm`} />
            )}
            {sleepBpm != null && (
              <VitalTile label={isFa ? 'نبض حین خواب' : 'Sleep Pulse'} value={`${toPersianDigits(sleepBpm)} bpm`} />
            )}
            {hrvMs != null && (
              <VitalTile label="HRV" value={`${toPersianDigits(hrvMs)} ms`} />
            )}
            {spo2 != null && (
              <VitalTile label="SpO₂" value={`${toPersianDigits(spo2)}٪`} />
            )}
            {respiratoryRate != null && (
              <VitalTile
                label={isFa ? 'نرخ تنفس' : 'Resp. Rate'}
                value={`${toPersianDigits(respiratoryRate)} ${isFa ? '/دقیقه' : '/min'}`}
              />
            )}
          </div>
        </section>
      )}

      {/* 8. Recorded Wearable Sleep Sessions */}
      {effectiveMode === 'live' && recordsData?.records?.[0]?.sessions?.length > 0 && (
        <HealthConnectReadings
          key={currentIso}
          isFa={isFa}
          title={isFa ? 'بازه‌های ثبت‌شدهٔ خواب' : 'Recorded sleep sessions'}
          records={recordsData.records[0].sessions}
          fields={[['durationMinutes', 'مدت خواب', 'Asleep', isFa ? 'دقیقه' : 'min']]}
        />
      )}

      {/* 9. Quick Bridge to Trends & Insights Tab */}
      <button
        type="button"
        onClick={onOpenTrends}
        className="card purple flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-start transition-colors hover:border-purple-500/30"
        data-tone="purple"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="chart" tone="purple" size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)]">
              {isFa ? 'مشاهده اینسایت آمار، بدهی خواب و نظم هفتگی' : 'View Sleep Insights, Debt & Weekly Consistency'}
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa ? 'تحلیل ۷ روزه، عوامل مؤثر، فازهای خواب و ریتم شبانه‌روزی' : '7-day stats, sleep factors, stages & circadian regularity'}
            </div>
          </div>
        </div>
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} className="shrink-0 text-[var(--label-2)]" />
      </button>
    </div>
  )
}

function VitalTile({ label, value }) {
  return (
    <div className="rounded-xl bg-black/[0.03] p-3 dark:bg-white/[0.05]">
      <div className="text-[11px] font-bold text-[var(--label-2)]">{label}</div>
      <div className="mt-1 text-sm font-black tabular-nums text-[var(--label)]" dir="ltr">
        {value}
      </div>
    </div>
  )
}
