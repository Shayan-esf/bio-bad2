import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'
import { COURSE_WEEK_PRESETS, PANEL, PRIMARY, SECONDARY, choice, CollapsibleChoiceRow } from './Glp1SettingsWidgets.jsx'

export default function Glp1ScheduleSection({
  protocol,
  activeDrug,
  openField,
  toggleField,
  setOpenField,
  customWeeks,
  setCustomWeeks,
  scheduleStart,
  setScheduleStart,
  saveCourseWeeks,
  saveProtocol,
}) {
  return (
    <section className={`${PANEL} min-w-0 overflow-hidden`} aria-label="مدت دوره و برنامه تزریق">
      <header className="flex items-start gap-2.5">
        <CardIcon name="calendar" tone="blue" size="sm" />
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-black text-(--label)">مدت دوره و زمان‌بندی تزریق</h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">طول دوره و زمان اولین نوبت برای محاسبه باقی‌مانده و یادآور</p>
        </div>
      </header>

      <CollapsibleChoiceRow
        label="مدت دوره (هفته)"
        valueLabel={Number(protocol.courseWeeks) > 0 ? `${fa(protocol.courseWeeks)} هفته` : 'تنظیم نشده'}
        open={openField === 'courseWeeks'}
        onToggle={() => toggleField('courseWeeks')}
      >
        <fieldset className="min-w-0">
          <legend className="sr-only">مدت دوره (هفته)</legend>
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {COURSE_WEEK_PRESETS.map(weeks => (
              <button
                key={weeks}
                type="button"
                className={choice(Number(protocol.courseWeeks) === weeks)}
                aria-pressed={Number(protocol.courseWeeks) === weeks}
                onClick={() => {
                  saveCourseWeeks(weeks)
                  setOpenField(null)
                }}
              >
                {fa(weeks)} هفته
              </button>
            ))}
          </div>
          <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <input
              type="number"
              min={1}
              max={104}
              inputMode="numeric"
              aria-label="مدت دلخواه دوره به هفته"
              placeholder="تعداد هفته دلخواه"
              value={customWeeks}
              onChange={event => setCustomWeeks(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={SECONDARY}
              onClick={() => {
                saveCourseWeeks(customWeeks)
                setOpenField(null)
              }}
              disabled={!Number(customWeeks) || Number(customWeeks) < 1 || Number(customWeeks) > 104}
            >
              ثبت مدت
            </button>
          </div>
        </fieldset>
      </CollapsibleChoiceRow>

      <form
        className="min-w-0 space-y-3 border-t border-(--sep) pt-4"
        onSubmit={event => {
          event.preventDefault()
          if (glp1SlotDate(scheduleStart)) {
            saveProtocol({
              scheduleStart,
              drugId: activeDrug.id,
              reminderEnabled: Boolean(protocol.scheduleStart && protocol.reminderEnabled),
            })
          }
        }}
      >
        <label className="block text-xs font-bold text-(--label)">
          تاریخ و ساعت اولین نوبت طبق برنامهٔ تجویزشده
          <span className="mt-2 block min-w-0 [&>span]:flex [&>span]:w-full [&>span>*]:min-w-0 [&>span>*]:flex-1">
          <PersianDateField
            withTime
            value={scheduleStart}
            onChange={event => setScheduleStart(event.target.value)}
            className={SECONDARY + ' w-full'}
            required
          />
          </span>
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="submit" className={PRIMARY + ' w-full'} disabled={!glp1SlotDate(scheduleStart)}>
            ذخیره برنامه
          </button>
          {protocol.scheduleStart && (
            <button
              type="button"
              className={SECONDARY + ' w-full'}
              onClick={() => {
                setScheduleStart('')
                saveProtocol({ scheduleStart: null, reminderEnabled: false })
              }}
            >
              توقف برنامه
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
