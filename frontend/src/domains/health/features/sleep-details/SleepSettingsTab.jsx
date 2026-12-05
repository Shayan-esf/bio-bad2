import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDurationFa, formatDuration } from '../../lib/sleep/sleep-model.js'
import CaffeineTimePicker24 from '@domains/today/features/caffeine/CaffeineTimePicker24.jsx'

const SLEEP_TARGET_PRESETS = [420, 450, 480, 510, 540] // 7h, 7.5h, 8h, 8.5h, 9h
const WIND_DOWN_PRESETS = [30, 45, 60]

export default function SleepSettingsTab({
  S,
  isConnected,
  providerName = 'Health Connect',
  syncing = false,
  onManualSync,
  onOpenConnect,
  onSaveSleepSettings,
  onOpenLog,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const recovery = S?.goals?.recovery || {}

  const [targetMinutes, setTargetMinutes] = useState(
    Number(recovery.targetSleepMinutes) || 480
  )
  const [targetBedTime, setTargetBedTime] = useState(
    recovery.targetBedTime || '23:30'
  )
  const [targetWakeTime, setTargetWakeTime] = useState(
    recovery.targetWakeTime || '07:30'
  )
  const [bedtimeReminder, setBedtimeReminder] = useState(
    Boolean(recovery.bedtimeReminder)
  )
  const [windDownMinutes, setWindDownMinutes] = useState(
    Number(recovery.windDownMinutes) || 45
  )
  const [activePicker, setActivePicker] = useState(null) // null | 'bed' | 'wake'

  const handleSave = () => {
    onSaveSleepSettings?.({
      targetSleepMinutes: targetMinutes,
      targetBedTime,
      targetWakeTime,
      bedtimeReminder,
      windDownMinutes,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Wearable / Health Connect Integration Card */}
      <section className="card purple p-4" data-tone="purple">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <CardIcon name="sensors" tone="purple" size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                <h3 className="m-0 text-sm font-black text-[var(--label)]">
                  {isConnected
                    ? (isFa ? `متصل به ${providerName}` : `Connected to ${providerName}`)
                    : (isFa ? `اتصال ساعت هوشمند (${providerName})` : `Connect ${providerName}`)}
                </h3>
              </div>
              <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
                {isConnected
                  ? (isFa
                      ? 'فازهای خواب عمیق، REM، سبک و علائم حیاتی شبانه به‌صورت خودکار دریافت می‌شوند.'
                      : 'Deep, REM, light sleep stages and overnight vitals sync automatically.')
                  : (isFa
                      ? 'با اتصال ساعت هوشمند، مراحل دقیق خواب و HRV شبانه بدون نیاز به ثبت دستی وارد می‌شوند.'
                      : 'Connect your smartwatch to automatically import sleep stages and overnight HRV.')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenConnect}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 text-xs font-black text-white shadow-xs transition-colors hover:bg-purple-700"
          >
            <Icon name="sensors" size={14} />
            <span>
              {isConnected
                ? (isFa ? 'مدیریت دسترسی‌ها' : 'Manage Permissions')
                : (isFa ? 'اتصال سریع ساعت' : 'Connect Now')}
            </span>
          </button>

          {isConnected && (
            <button
              type="button"
              onClick={onManualSync}
              disabled={syncing}
              className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-black/5 bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] disabled:opacity-50 dark:border-white/10"
            >
              <Icon name="refresh" size={14} className={syncing ? 'animate-spin' : ''} />
              <span>{isFa ? 'همگام‌سازی دستی الان' : 'Sync Now'}</span>
            </button>
          )}
        </div>
      </section>

      {/* 2. Nightly Sleep Duration Target */}
      <section className="card purple p-4" data-tone="purple">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardIcon name="moon" tone="purple" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">
                {isFa ? 'هدف مدت خواب شبانه' : 'Nightly Sleep Target'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                {isFa ? 'مبنای محاسبه امتیاز خواب و بدهی هفتگی' : 'Baseline for sleep score & weekly debt'}
              </p>
            </div>
          </div>
          <strong className="rounded-xl bg-purple-500/15 px-2.5 py-1 text-xs font-black text-purple-700 dark:text-purple-300 tabular-nums">
            {isFa ? formatDurationFa(targetMinutes) : formatDuration(targetMinutes)}
          </strong>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {SLEEP_TARGET_PRESETS.map(mins => {
            const active = targetMinutes === mins
            const hrsLabel = mins % 60 === 0
              ? `${mins / 60}`
              : `${Math.floor(mins / 60)}.۵`
            return (
              <button
                key={mins}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetMinutes(mins)}
                className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition-colors ${
                  active
                    ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                    : 'border-black/5 bg-black/[0.025] text-[var(--label)] hover:border-purple-500/40 dark:border-white/5 dark:bg-white/[0.04]'
                }`}
              >
                <span className="text-xs font-black tabular-nums">
                  {isFa ? toPersianDigits(hrsLabel) : (mins / 60)}
                </span>
                <span className={`text-[10px] font-bold ${active ? 'text-white/90' : 'text-[var(--label-2)]'}`}>
                  {isFa ? 'ساعت' : 'hrs'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Target Circadian Schedule (Bedtime & Wake Time) */}
      <section className="card purple p-4" data-tone="purple">
        <div className="mb-3 flex items-center gap-2">
          <CardIcon name="clock" tone="purple" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              {isFa ? 'پنجرهٔ هدف خواب و بیداری' : 'Target Circadian Window'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa ? 'تثبیت ساعت خواب، شاخص نظم و کیفیت ریکاوری را بالا می‌برد' : 'Consistent bed & wake times improve circadian recovery'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/5 bg-black/[0.02] p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--label-2)]">
              <Icon name="moon" size={13} className="text-purple-600 dark:text-purple-400" />
              <span>{isFa ? 'ساعت هدف خواب' : 'Target Bedtime'}</span>
            </div>
            <CaffeineTimePicker24
              value={targetBedTime}
              onChange={setTargetBedTime}
              isOpen={activePicker === 'bed'}
              onToggle={open => setActivePicker(open ? 'bed' : null)}
              themeColor="#9333EA"
              compact
            />
          </div>

          <div className="rounded-2xl border border-black/5 bg-black/[0.02] p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--label-2)]">
              <Icon name="sun" size={13} className="text-amber-500" />
              <span>{isFa ? 'ساعت هدف بیداری' : 'Target Wake Time'}</span>
            </div>
            <CaffeineTimePicker24
              value={targetWakeTime}
              onChange={setTargetWakeTime}
              isOpen={activePicker === 'wake'}
              onToggle={open => setActivePicker(open ? 'wake' : null)}
              themeColor="#F59E0B"
              compact
            />
          </div>
        </div>
      </section>

      {/* 4. Wind-Down & Bedtime Reminder */}
      <section className="card purple p-4" data-tone="purple">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              {isFa ? 'یادآور آماده‌سازی خواب (Wind-down)' : 'Wind-Down Bedtime Reminder'}
            </h3>
            <p className="mb-0 mt-1 text-xs text-[var(--label-2)]">
              {isFa
                ? 'پیش از ساعت هدف خواب برای قطع نور آبی و آرام‌سازی یادآوری دریافت کن.'
                : 'Get reminded to dim screens and wind down before your target bedtime.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={bedtimeReminder}
            onClick={() => setBedtimeReminder(v => !v)}
            aria-label={isFa ? 'یادآور آماده‌سازی خواب' : 'Wind-down reminder'}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
              bedtimeReminder ? 'bg-purple-600' : 'bg-black/15 dark:bg-white/20'
            }`}
          >
            <span
              className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
                bedtimeReminder ? 'right-1' : 'right-6'
              }`}
            />
          </button>
        </div>

        {bedtimeReminder && (
          <div className="mt-3 border-t border-black/5 pt-3 dark:border-white/5">
            <div className="mb-2 text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'زمان یادآوری پیش از خواب:' : 'Remind me before bedtime:'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {WIND_DOWN_PRESETS.map(mins => {
                const active = windDownMinutes === mins
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setWindDownMinutes(mins)}
                    className={`min-h-10 cursor-pointer rounded-xl border text-xs font-black transition-colors ${
                      active
                        ? 'border-purple-600 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                        : 'border-black/5 bg-black/[0.02] text-[var(--label-2)] dark:border-white/5 dark:bg-white/[0.03]'
                    }`}
                  >
                    {isFa ? `${toPersianDigits(mins)} دقیقه قبل` : `${mins}m prior`}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>

      {/* 5. Primary Save Button */}
      <button
        type="button"
        onClick={handleSave}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-4 py-3 text-sm font-black text-white shadow-sm transition-colors hover:bg-purple-700 active:scale-[0.99]"
      >
        <Icon name="check" size={16} />
        <span>{isFa ? 'ذخیره تنظیمات پنجره خواب' : 'Save Sleep Window Settings'}</span>
      </button>

      {/* 6. Manual Sleep Log Shortcut */}
      <button
        type="button"
        onClick={onOpenLog}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-black/5 bg-[var(--surface-2)] px-4 py-2.5 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] dark:border-white/10"
      >
        <Icon name="pencil" size={14} />
        <span>{isFa ? 'ثبت یا ویرایش دستی خواب امروز' : 'Log or Edit Sleep Manually'}</span>
      </button>
    </div>
  )
}
