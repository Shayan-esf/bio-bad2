import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * CycleLogCard
 * History of user self-reports and symptom logs with edit/delete actions.
 */
export default function CycleLogCard({
  logs = [],
  day = 14,
  onOpenLogFlow = () => {},
  onDeleteLog = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'تاریخچه خوداظهاری‌ها' : 'Self-Report History'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400">
            {isFa ? `${toPersianDigits(logs.length)} گزارش ثبت‌شده در چرخه` : `${logs.length} logs recorded`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenLogFlow()}
          className="px-3 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[11px] font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
        >
          {isFa ? '+ ثبت جدید' : '+ New Log'}
        </button>
      </div>

      {/* Logs List */}
      <div className="space-y-2">
        {logs.length === 0 ? (
          <div className="py-6 text-center text-slate-400 dark:text-slate-500 text-[11.5px]">
            {isFa ? 'هنوز خوداظهاری برای این چرخه ثبت نشده است.' : 'No logs recorded for this cycle yet.'}
          </div>
        ) : (
          logs.map((log) => {
            const isToday = log.day === day
            return (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 flex items-start justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[12px] font-extrabold text-[#0A090A] dark:text-white">
                      {isFa ? `روز ${toPersianDigits(log.day)}` : `Day ${log.day}`}
                    </span>
                    {isToday && (
                      <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300">
                        {isFa ? 'امروز' : 'Today'}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {toPersianDigits(log.symptomCount || log.symptoms?.length || 0)} {isFa ? 'مورد ثبت‌شده' : 'items'}
                    </span>
                  </div>

                  {log.note && (
                    <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-relaxed m-0 italic">
                      «{log.note}»
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLogFlow(log)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
                    title={isFa ? 'ویرایش' : 'Edit'}
                  >
                    <Icon name="edit" size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 transition-colors"
                    title={isFa ? 'حذف' : 'Delete'}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
