import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function ManualEntryHeader({
  onClose,
  isDatabaseConnected,
  totalDatabaseCount,
  selectedSlot,
  setSelectedSlot,
}) {
  return (
    <>
      {/* Mobile Drag Handle */}
      <div className="mx-auto mt-2.5 mb-1 h-1 w-10 shrink-0 rounded-full bg-black/15 dark:bg-white/20 md:hidden" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2.5 border-b border-[var(--sep)] px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <CardIcon name="search" tone="emerald" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="!m-0 !text-[15px] !font-black leading-tight text-[var(--label)]">
                بانک غذاها
              </h2>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                  isDatabaseConnected
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                }`}
              >
                <span className={`size-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {toFaNum(totalDatabaseCount)} غذا
              </span>
            </div>
            <p className="mb-0 mt-0.5 truncate text-[11px] font-medium text-[var(--label-2)]">
              غذاهای ایرانی و فیتنس با کالری و ماکرو
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-95"
          title="بستن"
          aria-label="بستن"
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {/* Slot Selector Strip */}
      <div className="flex items-center gap-2 border-b border-[var(--sep)] bg-[var(--surface-2)]/60 px-4 py-2">
        <span className="shrink-0 text-[11px] font-extrabold text-[var(--label-2)]">وعده:</span>
        <div className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] p-1">
          {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
            const info = MEAL_SLOTS[s]
            const active = selectedSlot === s
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedSlot(s)}
                className={`cursor-pointer truncate rounded-lg py-1.5 text-center text-[11px] font-extrabold transition-all active:scale-95 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {info.labelFa}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}