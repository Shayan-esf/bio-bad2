import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const englishWindows = {
  morning_fasted: 'Morning',
  pre_workout: 'Before training',
  intra_workout: 'During training',
  post_workout: 'After training',
  with_meals: 'With meals',
  bedtime: 'Before bed',
  general: 'Other times',
}

export default function MedicalSupplementGroups({
  interactions,
  groupedActiveItems,
  takenList,
  handleBatchToggleWindow,
  onToggleDayMedicalSupplement,
  removeFromRoutine,
  isFa,
  isFuture,
}) {
  const t = (fa, en) => isFa ? fa : en
  const digits = value => isFa ? toPersianDigits(value) : value
  const taken = new Set(takenList)

  return (
    <div className="space-y-3">
      {interactions.length > 0 && (
        <aside aria-label={t('نکات روتین مکمل‌ها', 'Supplement routine notes')} className="space-y-2 border-s-2 border-blue-500/30 ps-2.5">
          {interactions.map(note => (
            <div key={note.id} className={note.type === 'warning' ? 'text-amber-800 dark:text-amber-300' : 'text-blue-700 dark:text-blue-300'}>
              <p className="m-0 text-xs font-bold">{note.title}</p>
              <p className="m-0 mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">{note.message}</p>
            </div>
          ))}
        </aside>
      )}

      {groupedActiveItems.map(group => {
        const done = group.items.filter(item => taken.has(item.id)).length
        const complete = done === group.items.length
        return (
          <section key={group.id} className="overflow-hidden rounded-xl border border-[var(--sep)]">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 bg-[var(--surface-2)] px-2.5 py-1.5">
              <h3 className="m-0 flex items-center gap-1.5 text-xs font-extrabold">
                <Icon name={group.icon} size={15} className="text-blue-600 dark:text-blue-300" />
                {isFa ? group.label : englishWindows[group.id] || group.label}
                <span className="font-normal text-[var(--label-2)]">
                  {t(digits(done) + ' از ' + digits(group.items.length), done + ' of ' + group.items.length)}
                </span>
              </h3>
              {!isFuture && group.items.length > 1 && (
                <button type="button" onClick={() => handleBatchToggleWindow(group.items)}
                  className="min-h-11 rounded-lg px-2 text-xs font-bold text-blue-700 hover:bg-blue-500/10 dark:text-blue-300">
                  {complete ? t('لغو ثبت این گروه', 'Undo group logs') : t('ثبت باقی‌مانده‌ها', 'Log remaining')}
                </button>
              )}
            </div>
            <ul className="m-0 list-none divide-y divide-[var(--sep)] p-0">
              {group.items.map(item => {
                const completeItem = taken.has(item.id)
                const hasDetails = item.method || !item.isCoachPrescribed
                const dose = item.dose && (isFa ? toPersianDigits(item.dose) : item.dose)
                const timing = item.timing && (isFa ? toPersianDigits(item.timing) : item.timing)
                return (
                  <li key={item.id} className={'relative ' + (completeItem ? 'bg-blue-500/5' : '')}>
                      <button type="button" disabled={isFuture} aria-pressed={completeItem}
                        aria-label={t('مصرف ' + item.title, 'Intake for ' + item.title)}
                        onClick={() => onToggleDayMedicalSupplement(item.id)}
                        className={'flex min-h-12 w-full min-w-0 items-center gap-2.5 px-2.5 py-2 text-start enabled:hover:bg-blue-500/5 disabled:opacity-70 ' + (hasDetails ? 'pe-11' : '')}>
                        <span className={'flex size-6 shrink-0 items-center justify-center rounded-lg border ' + (completeItem
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-blue-500/40 text-blue-700 dark:text-blue-300')}>
                          <Icon name={completeItem ? 'check' : 'plus'} size={14} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <strong dir="auto" className="block break-words text-sm leading-tight">{item.title}</strong>
                          {(dose || timing) && <span className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 break-words text-xs text-[var(--label-2)]">
                            {dose && <bdi>{dose}</bdi>}
                            {dose && timing && <span aria-hidden="true">·</span>}
                            {timing && <bdi>{timing}</bdi>}
                          </span>}
                          {item.isCoachPrescribed && <span className="mt-0.5 block text-xs text-[var(--label-2)]">{t('برنامهٔ مربی', 'Coach plan')}</span>}
                        </span>
                        {completeItem && <span className="shrink-0 text-xs font-bold text-blue-700 dark:text-blue-300">
                          {t('ثبت شد', 'Logged')}
                        </span>}
                      </button>
                      {hasDetails && <details>
                        <summary aria-label={t('جزئیات ' + item.title, 'Details for ' + item.title)}
                          className="absolute end-0 top-0 flex min-h-12 min-w-11 cursor-pointer list-none items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] [&::-webkit-details-marker]:hidden">
                          <Icon name="info" size={16} />
                        </summary>
                        <div className="border-t border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
                          {item.method && <p className="m-0 text-xs leading-relaxed text-[var(--label-2)]">{item.method}</p>}
                          {!item.isCoachPrescribed && <button type="button"
                            onClick={() => removeFromRoutine(item)}
                            className="min-h-11 rounded-lg px-1 text-start text-xs font-bold text-rose-700 dark:text-rose-300">
                            {t('حذف از روتین', 'Remove from routine')}
                          </button>}
                        </div>
                      </details>}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
