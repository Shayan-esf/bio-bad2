import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const TYPE_META = {
  glass: { icon: 'cup', fa: 'لیوان آب', en: 'Glass' },
  bottle: { icon: 'drop', fa: 'بطری آب', en: 'Bottle' },
  bottle_sm: { icon: 'drop', fa: 'بطری کوچک', en: 'Small Bottle' },
  bottle_lg: { icon: 'bolt', fa: 'بطری بزرگ', en: 'Large Bottle' },
  shaker: { icon: 'dumbbell', fa: 'شیکر ورزشی', en: 'Shaker' },
  intra_workout: { icon: 'dumbbell', fa: 'آب حین تمرین', en: 'Intra-Workout' },
  electrolyte_drink: { icon: 'bolt', fa: 'نوشیدنی الکترولیت', en: 'Electrolyte Drink' },
  tea: { icon: 'cup', fa: 'چای / دمنوش', en: 'Tea / Herbal' },
  milk_doogh: { icon: 'sparkles', fa: 'شیر / دوغ', en: 'Milk / Doogh' },
  juice: { icon: 'apple', fa: 'آبمیوه طبیعی', en: 'Natural Juice' },
  coffee_bev: { icon: 'coffee', fa: 'قهوه (معادل آب)', en: 'Coffee (Effective)' },
  custom: { icon: 'drop', fa: 'مقدار دلخواه', en: 'Custom' },
}

function formatLogTime(ts, isFa) {
  if (!ts) return ''
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const raw = `${hh}:${mm}`
  return isFa ? toPersianDigits(raw) : raw
}

export function HydrationTimelineCard({ logs = [], isFa, onRemoveEntry }) {
  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="clock" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'ثبت‌های امروز' : 'Today Intake Log'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {logs.length > 0
                ? (isFa
                    ? `${toPersianDigits(logs.length)} نوبت ثبت‌شده`
                    : `${logs.length} entries logged`)
                : (isFa ? 'تاریخچهٔ نوبت‌های نوشیدن آب' : 'Timeline of your water logs')}
            </p>
          </div>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl bg-(--surface-2) px-4 py-6 text-center text-xs text-(--label-2)">
          <Icon name="drop" size={24} className="mx-auto mb-2 text-sky-500/50" />
          <p className="m-0 font-bold">
            {isFa ? 'هنوز نوبتی برای این روز ثبت نشده است.' : 'No water entries logged for this day yet.'}
          </p>
          <p className="m-0 mt-1 text-[11px] opacity-80">
            {isFa ? 'از دکمه‌های ثبت سریع بالا اولین لیوانت را ثبت کن.' : 'Use the quick-add buttons above to log your first glass.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {logs.map(entry => {
            const meta = TYPE_META[entry.type] || TYPE_META.custom
            const isIntra = entry.type === 'intra_workout'
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-black/5 bg-(--surface-2) px-3 py-2.5 dark:border-white/5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isIntra
                        ? 'bg-teal-500/12 text-teal-600 dark:text-teal-400'
                        : 'bg-sky-500/12 text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    <Icon name={meta.icon} size={15} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-extrabold text-(--label)">
                      {isFa ? meta.fa : meta.en}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-(--label-2) tabular-nums">
                      {formatLogTime(entry.t, isFa)}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-black tabular-nums text-sky-700 dark:text-sky-300">
                    +{toPersianDigits(entry.amount)} ml
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
                    aria-label={isFa ? 'حذف این ثبت' : 'Remove entry'}
                    title={isFa ? 'حذف' : 'Remove'}
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
