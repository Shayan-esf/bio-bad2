import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { ACTION, SECONDARY } from './Glp1SettingsWidgets.jsx'

export function Glp1TitrationSection({
  titration,
  isCustomDrug,
  activeDrug,
  stepWeek,
  setStepWeek,
  stepDose,
  setStepDose,
  addTitrationStep,
  removeTitrationStep,
}) {
  return (
    <div className="border-t border-(--sep) pt-3">
      <div className="mb-2 text-xs font-extrabold text-(--label)">برنامه تیتراسیون (پله‌های ارتقای دوز)</div>
      {titration.plan.length > 0 && (
        <ul className="m-0 mb-2.5 list-none space-y-1.5 p-0">
          {titration.plan.map(step => (
            <li key={step.startWeek} className="flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs">
              <span className="font-bold text-(--label)">
                از هفته {fa(step.startWeek)} · <strong className="text-blue-700 dark:text-blue-300">{fa(step.doseMg)} میلی‌گرم</strong>
              </span>
              <button
                type="button"
                aria-label={`حذف پله هفته ${fa(step.startWeek)}`}
                onClick={() => removeTitrationStep(step.startWeek)}
                className="rounded-lg px-2 py-1 text-[11px] font-bold text-(--label-2) hover:bg-blue-500/15"
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={addTitrationStep} className="grid grid-cols-3 gap-2">
        <input
          type="number"
          min={1}
          max={104}
          inputMode="numeric"
          aria-label="شماره هفته شروع دوز"
          placeholder="از هفته..."
          value={stepWeek}
          onChange={event => setStepWeek(event.target.value)}
          className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 text-xs font-bold text-(--label)"
        />
        {isCustomDrug ? (
          <input
            type="number"
            min={0.05}
            max={50}
            step="any"
            inputMode="decimal"
            aria-label="دوز پله تیتراسیون"
            placeholder="دوز (mg)"
            value={stepDose}
            onChange={event => setStepDose(event.target.value)}
            className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 text-xs font-bold text-(--label)"
          />
        ) : (
          <select
            aria-label="دوز پله تیتراسیون"
            value={stepDose}
            onChange={event => setStepDose(event.target.value)}
            className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-2 text-xs font-bold text-(--label)"
          >
            {activeDrug.dosesMg.map(val => (
              <option key={val} value={val}>{fa(val)} میلی‌گرم</option>
            ))}
          </select>
        )}
        <button type="submit" className={SECONDARY}>افزودن پله</button>
      </form>
    </div>
  )
}

export function Glp1ArchiveCourseBar({ hasCourse, confirmArchive, setConfirmArchive, endCourse }) {
  if (!hasCourse) return null
  return (
    <div className="border-t border-(--sep) pt-3">
      {confirmArchive ? (
        <div className="rounded-xl bg-(--surface-2) p-3">
          <p className="m-0 text-xs text-(--label)">
            با قطع دوره در بیوپاد، سوابق آن آرشیو و برنامه و یادآور تزریق پاک می‌شوند.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button type="button" className={`${ACTION} bg-red-700 text-white hover:bg-red-800`} onClick={endCourse}>
              تأیید قطع دوره
            </button>
            <button type="button" className={SECONDARY} onClick={() => setConfirmArchive(false)}>
              انصراف
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`${ACTION} w-full bg-red-500/10 text-red-700 hover:bg-red-500/15 dark:text-red-300`}
          onClick={() => setConfirmArchive(true)}
        >
          قطع دوره
        </button>
      )}
    </div>
  )
}
