import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export function EmptyDietPlan({
  isFa,
  isSyncing,
  dietaryStyle,
  dietaryOptions = [],
  onSelectDietaryStyle,
  onOpenPresets,
  onLoadCoachTemplate,
  onCreateBlankPlan,
  onPullFromBackend,
}) {
  const showStylePicker = !dietaryStyle || dietaryStyle === 'none'

  return (
    <section
      className="card emerald mb-4 rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 shadow-sm"
      data-tone="emerald"
      aria-label={isFa ? 'شروع برنامه رژیم' : 'Start a diet plan'}
    >
      {/* Compact Hero Header */}
      <div className="mb-3.5 flex items-center gap-3">
        <CardIcon name="clipboard" tone="emerald" size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="!m-0 truncate !text-sm !font-black leading-tight text-[var(--label)]">
            {isFa ? 'شروع برنامهٔ غذایی' : 'Start your meal plan'}
          </h2>
          <p className="mb-0 mt-0.5 truncate text-[11px] leading-snug text-[var(--label-2)]">
            {isFa ? 'مسیر شروع را انتخاب کن؛ بعداً قابل ویرایش است.' : 'Pick a starting point; editable anytime.'}
          </p>
        </div>
      </div>

      {/* Compact inline dietary style picker (replaces bulky amber FeatureUnlockGate) */}
      {showStylePicker && dietaryOptions.length > 0 && onSelectDietaryStyle && (
        <div className="mb-4 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[var(--label)]">
              {isFa ? 'سبک غذایی تو چیست؟' : 'Your dietary style'}
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              {isFa ? 'اختیاری · شخصی‌سازی' : 'Optional'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {dietaryOptions.map(opt => {
              const selected = dietaryStyle === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectDietaryStyle(opt.id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all active:scale-[0.98] ${
                    selected
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label-2)] hover:border-emerald-500/35 hover:text-emerald-700 dark:hover:text-emerald-300'
                  }`}
                >
                  {opt.icon && <Icon name={opt.icon} size={12} />}
                  <span>{isFa ? opt.labelFa : opt.id}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Primary Action */}
      <button
        type="button"
        onClick={onOpenPresets}
        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-emerald-600 px-4 py-3 text-start text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <Icon name="book" size={18} />
          </span>
          <span className="min-w-0">
            <strong className="block text-sm font-black leading-tight">
              {isFa ? 'انتخاب برنامهٔ آماده' : 'Browse ready plans'}
            </strong>
            <small className="mt-0.5 block text-[11px] font-medium text-white/85">
              {isFa ? 'الگوهای ۷ روزهٔ ورزشی متناسب با هدف' : '7-day sports presets by goal'}
            </small>
          </span>
        </span>
        <Icon name="chevronLeft" size={16} className="shrink-0" />
      </button>

      {/* Secondary Actions */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onCreateBlankPlan}
          disabled={isSyncing}
          className="flex min-h-14 cursor-pointer flex-col items-start justify-center gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-2.5 text-start transition-colors hover:border-emerald-500/30 disabled:opacity-50"
        >
          <span className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
            <Icon name="plus" size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>{isFa ? 'ساخت برنامهٔ شخصی' : 'Create my own'}</span>
          </span>
          <span className="text-[10.5px] font-medium text-[var(--label-2)]">
            {isFa ? 'وعده‌ها را خودت بچین' : 'Build from scratch'}
          </span>
        </button>

        <button
          type="button"
          onClick={onLoadCoachTemplate}
          disabled={isSyncing}
          className="flex min-h-14 cursor-pointer flex-col items-start justify-center gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-2.5 text-start transition-colors hover:border-emerald-500/30 disabled:opacity-50"
        >
          <span className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
            <Icon name="sparkles" size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>{isFa ? 'نمونهٔ مربی' : 'Coach template'}</span>
          </span>
          <span className="text-[10.5px] font-medium text-[var(--label-2)]">
            {isFa ? 'الگوی استاندارد آماده' : 'Standard coach sample'}
          </span>
        </button>
      </div>

      {/* Subtle Server Restore */}
      <div className="mt-3.5 border-t border-[var(--sep)] pt-3 text-center">
        <button
          type="button"
          onClick={onPullFromBackend}
          disabled={isSyncing}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-400"
        >
          <Icon name="refresh" className={isSyncing ? 'animate-spin' : ''} size={14} />
          <span>{isFa ? 'برنامه‌ای روی سرور دارم (بازیابی)' : 'Restore from server'}</span>
        </button>
      </div>
    </section>
  )
}
