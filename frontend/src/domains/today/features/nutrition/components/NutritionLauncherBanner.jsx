import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function NutritionLauncherBanner({ onOpenDiet }) {
  return (
    <div className="card p-4 sm:p-5 rounded-2xl border border-[var(--sep)] flex flex-col gap-3 shadow-xs">
      <div className="flex flex-col items-start gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="clipboard" tone="blue" size="md" />
          <h4 className="m-0 text-[18px] font-black text-[var(--label)]">
            برنامه غذایی هفتگی
          </h4>
        </div>
        <p className="m-0 w-full text-xs leading-5 text-[var(--label-2)]">
          تنظیم هوشمند وعده‌های شنبه تا جمعه با بانک جامع ۱۵,۸۵۴ غذا، جایگزین‌های پروتئینی و اتوبالانس کالری
        </p>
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
