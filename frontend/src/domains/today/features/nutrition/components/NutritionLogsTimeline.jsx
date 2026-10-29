import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'

export default function NutritionLogsTimeline({
  entries,
  takenSupplements = [],
  takenVitamins = [],
  onDeleteEntry,
  onUntickSupplement,
  onUntickVitamin,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const totalCount = (entries?.length || 0) + (takenSupplements?.length || 0) + (takenVitamins?.length || 0)

  if (totalCount === 0) {
    return (
      <div className="card p-6 mb-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 text-center flex flex-col items-center justify-center gap-2">
        <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-3)] mb-1">
          <Icon name="clock" style={{ fontSize: 18 }} />
        </div>
        <p className="m-0 text-[14px] font-bold text-[var(--label-2)]">
          {isFa ? 'هنوز هیچ وعده یا مکملی برای امروز ثبت نشده است' : 'No entries logged today yet'}
        </p>
        <p className="m-0 text-[12px] text-[var(--label-3)]">
          {isFa ? 'از بخش بالا یکی از پریست‌ها را بزنید یا به شکل دستی ثبت کنید.' : 'Use quick presets above to log your intake.'}
        </p>
      </div>
    )
  }

  return (
    <div className="card p-5 mb-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CardIcon name="clipboard" tone="mint" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
              {isFa ? 'ریز اقلام مصرف‌شده امروز' : 'Today Intake Log'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {toPersianDigits(totalCount)} {isFa ? 'مورد ثبت شده' : 'items recorded'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col divide-y divide-black/5 dark:divide-white/5">
        {entries.map(entry => (
          <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3 group">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-[11px] font-mono text-[var(--label-3)] flex-none">
                {entry.time ? toPersianDigits(entry.time) : '--:--'}
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[13px] font-bold text-[var(--label)] truncate">
                  {entry.title}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-[var(--label-2)]">
                  {entry.proteinGrams > 0 && (
                    <span className="text-amber-500 font-semibold">
                      {toPersianDigits(entry.proteinGrams)} {isFa ? 'گرم پروتئین' : 'g protein'}
                    </span>
                  )}
                  {entry.creatineGrams > 0 && (
                    <span className="text-blue-500 font-semibold">
                      {toPersianDigits(entry.creatineGrams)} {isFa ? 'گرم کراتین' : 'g creatine'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDeleteEntry(entry.id)}
              className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'حذف این مورد' : 'Delete'}
            >
              <Icon name="trash" style={{ fontSize: 13 }} />
            </button>
          </div>
        ))}

        {/* Ticked medical supplements of the day (from the routine section above) */}
        {takenSupplements.map(sup => (
          <div key={`taken_sup_${sup.id}`} className="py-2.5 flex items-center justify-between gap-3 group">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-5 h-5 rounded-lg bg-purple-600 text-white flex items-center justify-center flex-none text-[10px] font-bold">
                ✓
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[13px] font-bold text-[var(--label)] truncate">
                  {sup.title}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-[var(--label-2)] flex-wrap">
                  <span className="px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-bold shrink-0">
                    {isFa ? 'مکمل' : 'Supplement'}
                  </span>
                  {sup.dose && <span className="font-mono">{sup.dose}</span>}
                  {sup.timing && <span className="font-mono truncate">{sup.timing}</span>}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUntickSupplement(sup.id)}
              className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'لغو علامت مصرف' : 'Undo'}
            >
              <Icon name="trash" style={{ fontSize: 13 }} />
            </button>
          </div>
        ))}

        {/* Ticked vitamins of the day */}
        {takenVitamins.map(vit => (
          <div key={`taken_vit_${vit.id}`} className="py-2.5 flex items-center justify-between gap-3 group">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-5 h-5 rounded-lg bg-amber-500 text-white flex items-center justify-center flex-none text-[10px] font-bold">
                ✓
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[13px] font-bold text-[var(--label)] truncate">
                  {vit.title}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-[var(--label-2)] flex-wrap">
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold shrink-0">
                    {isFa ? 'ویتامین' : 'Vitamin'}
                  </span>
                  {vit.dose && <span className="font-mono">{vit.dose}</span>}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUntickVitamin(vit.id)}
              className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'لغو علامت مصرف' : 'Undo'}
            >
              <Icon name="trash" style={{ fontSize: 13 }} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
