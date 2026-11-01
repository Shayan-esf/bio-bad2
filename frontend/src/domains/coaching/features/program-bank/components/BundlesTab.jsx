import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function BundlesTab({
  filteredBundles,
  handleOpenAssignModal,
  setPreviewDetailItem,
}) {
  return (
<div className="space-y-4">
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
      <Icon name="rocket" size={16} className="text-indigo-500" />
      <span>پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)</span>
    </h3>
    <span className="text-xs text-[var(--label-3)]">
      {toPersianDigits(filteredBundles.length)} پکیج آماده انتساب
    </span>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {filteredBundles.map(bundle => (
      <div
        key={bundle.id}
        className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-4"
      >
        <div className="space-y-3">
          {/* Card Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${bundle.color} text-white flex items-center justify-center shadow-md`}>
                <Icon name={bundle.icon} size={20} />
              </div>
              <div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {bundle.badge}
                </span>
                <h4 className="text-sm sm:text-base font-black text-[var(--label)] m-0 mt-1">
                  {bundle.title}
                </h4>
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
            {bundle.subtitle}
          </p>

          {/* 3 Pillars Summary */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--sep)] text-xs">
            <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
              <div className="text-[10px] text-amber-500 font-bold flex items-center gap-1">
                <Icon name="dumbbell" size={11} />
                <span>تمرین</span>
              </div>
              <div className="text-[11px] font-black text-[var(--label)] truncate">
                {bundle.workout.splitTitle}
              </div>
              <div className="text-[10px] text-[var(--label-3)]">
                {toPersianDigits(bundle.workout.daysCount)} روز در هفته
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
              <div className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                <Icon name="apple" size={11} />
                <span>رژیم</span>
              </div>
              <div className="text-[11px] font-black text-[var(--label)] truncate">
                {toPersianDigits(bundle.nutrition.targetKcal)} kcal
              </div>
              <div className="text-[10px] text-[var(--label-3)]">
                {toPersianDigits(bundle.nutrition.proteinG)}g پروتئین
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-0.5">
              <div className="text-[10px] text-purple-500 font-bold flex items-center gap-1">
                <Icon name="bolt" size={11} />
                <span>مکمل‌ها</span>
              </div>
              <div className="text-[11px] font-black text-[var(--label)] truncate">
                {toPersianDigits(bundle.supplements.items.length)} مکمل
              </div>
              <div className="text-[10px] text-[var(--label-3)]">استک هدفمند</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPreviewDetailItem({ type: 'bundle', item: bundle })}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
          >
            مشاهده جزئیات
          </button>

          <button
            type="button"
            onClick={() => handleOpenAssignModal('bundle', bundle.title, bundle)}
            className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Icon name="check" size={13} />
            <span>اعمال روی پرونده شاگرد</span>
          </button>
        </div>
      </div>
    ))}
  </div>
</div>
  )
}
