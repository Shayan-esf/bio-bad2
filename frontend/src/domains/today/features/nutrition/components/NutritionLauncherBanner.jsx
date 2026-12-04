import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function NutritionLauncherBanner({ onOpenDiet }) {
  return (
    <div className="card p-4 sm:p-5 rounded-2xl border border-[var(--sep)] flex flex-col gap-3 shadow-xs">
      <div className="flex items-center gap-3">
        <CardIcon name="clipboard" tone="blue" size="md" />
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
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-center text-sm font-bold text-blue-800 transition-colors hover:bg-blue-500/15 dark:text-blue-200 cursor-pointer"
      >
        <span>ورود به میز کار رژیم هفتگی</span>
        <Icon name="chevronLeft" style={{ fontSize: 12 }} />
      </button>
    </div>
  )
}
