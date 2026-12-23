import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'

const TIME_PRESETS = ['19:00', '20:00', '21:00', '22:00']
const MINUTE_JUMPS = [0, 15, 30, 45]

function parseTimeParts(timeStr) {
  const parts = (timeStr || '20:00').split(':').map(Number)
  const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 20
  const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
  return [h, m]
}

export default function FastingTimePickerPanel({
  timePanelId,
  timeOpen,
  setTimeOpen,
  selectedTime,
  hours,
  minutes,
  isFa,
  setTimeValue,
}) {
  return (
    <div id={timePanelId} data-open={timeOpen} inert={!timeOpen} className="fasting-expandable">
      <div className="rounded-2xl border border-blue-500/20 bg-[var(--surface-2)] p-3">
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">{t("Common times:")}</span>
          {TIME_PRESETS.map(preset => {
            const [ph, pm] = parseTimeParts(preset)
            const active = selectedTime === preset
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={active}
                onClick={() => setTimeValue(ph, pm)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'border-black/6 bg-[var(--surface-1)] text-[var(--label)] hover:border-blue-500/40 dark:border-white/8'
                }`}
              >
                {isFa ? toPersianDigits(preset) : preset}
              </button>
            )
          })}
        </div>

        <div dir="ltr" className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-black/6 bg-[var(--surface-1)] p-2.5 dark:border-white/8">
          <div className="text-center">
            <div className="mb-1 text-[10px] font-bold text-[var(--label-3)]">{t("Hour")}</div>
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                aria-label={t("Decrease hour")}
                onClick={() => setTimeValue(hours === 0 ? 23 : hours - 1, minutes)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
              >
                −
              </button>
              <span className="min-w-9 text-center text-lg font-black tabular-nums text-blue-600 dark:text-blue-400">
                {isFa ? toPersianDigits(String(hours).padStart(2, '0')) : String(hours).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label={t("Increase hour")}
                onClick={() => setTimeValue(hours === 23 ? 0 : hours + 1, minutes)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
              >
                +
              </button>
            </div>
          </div>

          <span className="pt-4 text-lg font-black text-blue-600 dark:text-blue-400">:</span>

          <div className="text-center">
            <div className="mb-1 text-[10px] font-bold text-[var(--label-3)]">{t("Min")}</div>
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                aria-label={t("Decrease minute")}
                onClick={() => {
                  const rounded = Math.floor(minutes / 5) * 5
                  setTimeValue(hours, rounded <= 0 ? 55 : rounded - 5)
                }}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
              >
                −
              </button>
              <span className="min-w-9 text-center text-lg font-black tabular-nums text-blue-600 dark:text-blue-400">
                {isFa ? toPersianDigits(String(minutes).padStart(2, '0')) : String(minutes).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label={t("Increase minute")}
                onClick={() => {
                  const rounded = Math.floor(minutes / 5) * 5
                  setTimeValue(hours, rounded >= 55 ? 0 : rounded + 5)
                }}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {MINUTE_JUMPS.map(m => {
              const active = selectedTime && minutes === m
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTimeValue(hours, m)}
                  className={`cursor-pointer rounded-lg border px-2 py-1 text-[10.5px] font-bold tabular-nums transition-colors ${
                    active
                      ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'border-black/6 bg-[var(--surface-1)] text-[var(--label-2)] hover:border-blue-500/40 dark:border-white/8'
                  }`}
                >
                  :{isFa ? toPersianDigits(String(m).padStart(2, '0')) : String(m).padStart(2, '0')}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!selectedTime) setTimeValue(hours, minutes)
              setTimeOpen(false)
            }}
            className="cursor-pointer rounded-lg bg-blue-700 px-3 py-1.5 text-[11px] font-black text-white transition-colors hover:bg-blue-600"
          >
            {t("Done")}
          </button>
        </div>
      </div>
    </div>
  )
}
