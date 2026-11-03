import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function StretchCompletedView({ catalogExercises, routine, close }) {
  return (
    <div className="text-center py-6 space-y-4">
      <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-3xl shadow-xs">
        ✨
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-black text-[var(--label)] m-0">
          خسته نباشی قهرمان!
        </h3>
        <p className="text-xs sm:text-sm text-[var(--label-2)] m-0 max-w-xs mx-auto leading-relaxed">
          حرکات کششی کاتالوگ با موفقیت انجام شد. خشکی و گرفتگی نشستن رها شد و بدنت سبک و آماده ادامه‌س.
        </p>
      </div>

      <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 max-w-xs mx-auto text-xs font-bold text-[var(--label)] flex items-center justify-around">
        <div>
          <span className="block text-[10px] text-[var(--label-3)]">حرکات کاتالوگ</span>
          <span>{toPersianDigits(catalogExercises.length)} حرکت</span>
        </div>
        <div className="w-px h-6 bg-[var(--sep-2)]" />
        <div>
          <span className="block text-[10px] text-[var(--label-3)]">مدت زمان</span>
          <span className="text-emerald-600 dark:text-emerald-400">~{toPersianDigits(routine.durationMin)} دقیقه</span>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={close}
          className="py-3 px-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer active:scale-95"
        >
          عالی بود، بازگشت به روزمرگی
        </button>
      </div>
    </div>
  )
}