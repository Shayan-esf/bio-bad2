import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { getWeekdayLabels } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { ALL_DAYS, buildCourseWindow, normalizeTimes, reminderDays, reminderTimes } from '@domains/nutrition/lib/medication/schedule.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import MedicationPushSetup from './MedicationPushSetup.jsx'
import { timePresets, intervalPresets, validReminderTime } from './medication-section-helpers.js'

const coursePresets = [0, 7, 10, 14, 30]

export default function MedicationReminderFields({
  showReminder,
  setShowReminder,
  form,
  setForm,
  isFa,
  tr,
  lang,
  dayOrder,
  days,
  everyDay,
  formTimes,
  timeLabel,
  dayText,
  openReminderTime,
  addIntervalPreset,
  removeFormTime,
  toggleDay,
  canManage,
  canUseLocally,
  account,
  preferences,
}) {
  return (
    <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
      <button type="button" aria-expanded={showReminder} aria-controls="medication-reminder-fields"
        onClick={() => setShowReminder(value => !value)}
        className="flex min-h-11 w-full items-center gap-2 px-3 text-start text-xs font-bold">
        <IllustratedIcon name="bell" size={20} className="shrink-0" />
        <span className="flex-1">{t("Set a reminder")}</span>
        <span className="text-[var(--label-2)]">{formTimes.length > 0
          ? <><bdi>{formTimes.length > 1 ? `${toPersianDigits(formTimes.length)} نوبت` : timeLabel(formTimes[0])}</bdi> · {dayText(form)}</>
          : t("Optional")}</span>
        <Icon name="chevronDown" size={14} className={showReminder ? 'rotate-180' : ''} />
      </button>
      <div id="medication-reminder-fields" hidden={!showReminder} className="space-y-2.5 border-t border-[var(--sep)] px-3 pb-3 pt-2.5">
        <div>
          <span className="mb-1 block text-xs font-bold">
            {t("Reminder time")}
          </span>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
              <IllustratedIcon name="clock" size={22} />
            </span>
            <input id="medication-reminder-time" type="text" dir="ltr" readOnly aria-haspopup="dialog"
              placeholder={timeLabel('00:00')}
              aria-label={t("Reminder time")}
              value={timeLabel(form.time)}
              onClick={openReminderTime}
              onKeyDown={event => {
                if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return
                event.preventDefault()
                openReminderTime()
              }}
              aria-invalid={!validReminderTime(form.time)}
              className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-base font-bold tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            {formTimes.length > 0 && <button type="button"
              className="min-h-11 shrink-0 px-2 text-xs font-bold text-blue-700 dark:text-blue-300"
              onClick={() => setForm(current => ({ ...current, time: '', times: [], push: false }))}>
              {t("Clear")}
            </button>}
          </div>
          {formTimes.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label={tr('نوبت‌های انتخاب‌شده', 'Selected dose times')}>
              {formTimes.map(slot => (
                <span key={slot} className="inline-flex items-center gap-1 rounded-lg border border-blue-500/35 bg-blue-500/10 px-2 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                  <bdi>{timeLabel(slot)}</bdi>
                  <button
                    type="button"
                    onClick={() => removeFormTime(slot)}
                    aria-label={tr(`حذف نوبت ${slot}`, `Remove ${slot}`)}
                    className="inline-flex size-4 items-center justify-center rounded-full border-0 bg-transparent p-0 text-blue-700/70 hover:text-rose-600 dark:text-blue-300/70 cursor-pointer"
                  >
                    <Icon name="xmark" size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {timePresets.map(preset => (
              <button key={preset} type="button" onClick={() => setForm(current => {
                const next = normalizeTimes([...reminderTimes(current), preset])
                return { ...current, time: next[0] || '', times: next }
              })}
                aria-pressed={formTimes.includes(preset)}
                className={'min-h-9 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                  (formTimes.includes(preset)
                    ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                    : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                <bdi>{timeLabel(preset)}</bdi>
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-bold text-[var(--label-2)]">{tr('چندنوبته:', 'Intervals:')}</span>
            {intervalPresets.map(preset => {
              const active = preset.times.join(',') === formTimes.join(',')
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => addIntervalPreset(preset.times)}
                  className={'min-h-8 rounded-lg border px-2 text-[10.5px] font-bold transition-colors cursor-pointer ' +
                    (active
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}
                >
                  {tr(preset.labelFa, preset.labelEn)}
                </button>
              )
            })}
          </div>
        </div>

        {form.time && <div className="border-t border-[var(--sep)] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold">{t("Reminder days")}</span>
            <button type="button" onClick={() => setForm(current => ({ ...current, days: [...ALL_DAYS] }))}
              className={'min-h-9 rounded-lg px-2 text-[11px] font-bold ' +
                (everyDay ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300' : 'text-[var(--label-2)] hover:bg-[var(--surface)]')}>
              {t("Every day")}
            </button>
          </div>
          <div role="group" aria-label={t("Reminder days")} className="grid grid-cols-7 gap-1">
            {dayOrder.map(day => {
              const on = days.includes(day)
              const label = getWeekdayLabels(day, lang)
              return (
                <button key={day} type="button" aria-pressed={on} aria-label={label.full} title={label.full}
                  onClick={() => toggleDay(day)}
                  className={'flex min-h-10 items-center justify-center rounded-lg border text-[11px] font-bold transition-colors ' +
                    (on
                      ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                  {label.short}
                </button>
              )
            })}
          </div>
          {!everyDay && <p className="m-0 mt-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
            {t("Reminder on ")}<bdi>{dayText(form)}</bdi>{t(".")}
          </p>}
        </div>}

        {form.time && form.tz !== localTZ() && <p className="m-0 text-xs text-[var(--label-2)]"><bdi>{form.tz}</bdi></p>}
        <div className="border-t border-[var(--sep)] pt-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold">{isFa ? 'دوره مصرف (اختیاری)' : 'Course duration (optional)'}</span>
            {form.course && <span className="text-[10.5px] font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">
              {isFa ? `تا ${toPersianDigits(form.course.endDate)}` : `Until ${form.course.endDate}`}
            </span>}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {coursePresets.map(daysVal => {
              const active = daysVal === 0 ? !form.course : form.course?.days === daysVal
              return (
                <button
                  key={daysVal}
                  type="button"
                  onClick={() => setForm(cur => ({ ...cur, course: daysVal === 0 ? null : buildCourseWindow(daysVal) }))}
                  className={`min-h-8 rounded-lg border px-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                  }`}
                >
                  {daysVal === 0 ? (isFa ? 'دائمی' : 'Ongoing') : (isFa ? `${toPersianDigits(daysVal)} روزه` : `${daysVal}d`)}
                </button>
              )
            })}
          </div>
        </div>
        {form.time && canManage && <label className="flex min-h-10 items-center gap-2 text-xs">
          <input type="checkbox" className="size-4 accent-blue-600" checked={form.push}
            onChange={event => setForm({ ...form, push: event.target.checked })} />
          {t("Send a push notification at the scheduled time")}
        </label>}
        {form.id && form.time && <label className="flex min-h-10 items-center gap-2 text-xs">
          <input type="checkbox" className="size-4 accent-blue-600" checked={form.active}
            onChange={event => setForm({ ...form, active: event.target.checked })} />
          {t("Reminder enabled")}
        </label>}
        {canManage && form.push && <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />}
        {canUseLocally && <p className="m-0 rounded-lg bg-[var(--surface)] px-2 py-1.5 text-[11px] leading-relaxed text-[var(--label-2)]">
          {t("In-app reminders work without an account. Sign in for push notifications.")}
        </p>}
      </div>
    </div>
  )
}
