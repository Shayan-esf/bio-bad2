import Icon from '@shared/ui/Icon.jsx'

export default function NutritionLauncherBanner({ onOpenDiet }) {
  return (
    <div className="card p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
          📋
        </div>
        <div>
          <h4 className="m-0 text-sm sm:text-base font-black text-[var(--label)]">
            چیدمان و طراحی برنامه رژیم غذایی هفتگی
          </h4>
          <p className="m-0 text-xs text-[var(--label-2)] mt-0.5">
            تنظیم هوشمند وعده‌های شنبه تا جمعه با بانک جامع ۱۵,۸۵۴ غذا، جایگزین‌های پروتئینی و اتوبالانس کالری
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenDiet}
        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer shadow-xs transition-all active:scale-95 flex items-center gap-1.5 shrink-0"
      >
        <span>ورود به میز کار رژیم هفتگی</span>
        <Icon name="chevronRight" style={{ fontSize: 12 }} />
      </button>
    </div>
  )
}
