import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'

export function MuscleDrilldownPanel({
  reduce,
  EASE,
  selectedMuscle,
  exercisesForSelectedMuscle,
}) {
  if (!selectedMuscle) return null
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
      className="flex flex-col gap-2 rounded-xl border border-[var(--amber)]/20 bg-[var(--amber)]/[0.07] p-3.5"
    >
      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--label)]">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon name="check" size={13} className="text-[var(--amber)] shrink-0" />
          <span className="truncate">حرکات تحریک‌کننده عضله «{t(MUSCLE_NAME[selectedMuscle])}» در برنامه:</span>
        </div>
        <span className="font-mono text-[var(--label-3)] shrink-0">{toPersianDigits(exercisesForSelectedMuscle.length)} حرکت</span>
      </div>

      {exercisesForSelectedMuscle.length > 0 ? (
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          {exercisesForSelectedMuscle.map((exItem, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] p-2.5"
            >
              <div className="min-w-0">
                <div className="font-bold text-[var(--label)] truncate">{exItem.name}</div>
                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                  {exItem.dayTitle} · {toPersianDigits(exItem.sets)} ست × {exItem.reps} تکرار
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-[var(--label-2)] shrink-0">
                {toPersianDigits(exItem.effectiveSets)} ست مؤثر
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-1 text-xs text-[var(--label-3)]">
          حرکت مستقیمی برای این عضله در دامنه انتخابی یافت نشد.
        </div>
      )}
    </motion.div>
  )
}

export function MuscleVolumeCards({
  muscles,
  activeLoad,
  maxMuscleSets,
  selectedMuscle,
  onSelect,
  getRpTier,
}) {
  return (
    <div className="space-y-2 md:hidden">
      {muscles.map(m => {
        const sets = Math.round((activeLoad[m] || 0) * 10) / 10
        const tier = getRpTier(sets)
        const pctOfMax = Math.round((sets / maxMuscleSets) * 100)
        const isSel = selectedMuscle === m

        return (
          <button
            key={m}
            type="button"
            onClick={() => onSelect(m)}
            aria-pressed={isSel}
            className={`w-full text-start p-3 rounded-xl border transition-colors ${
              isSel ? 'bg-[var(--amber)]/10 border-[var(--amber)]/35' : 'bg-[var(--surface-2)] border-[var(--sep)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: tier.dotColor }} />
                <span className="font-bold text-[var(--label)] truncate">{t(MUSCLE_NAME[m])}</span>
              </span>
              <span className="shrink-0 font-mono font-black text-[var(--label)]">
                {toPersianDigits(sets)} <span className="text-[10.5px] font-normal text-[var(--label-3)]">ست</span>
              </span>
            </div>

            <div className="mt-2 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pctOfMax}%`, backgroundColor: tier.dotColor }}
              />
            </div>

            <div className="mt-2">
              <span className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded-full border ${tier.color}`}>
                {tier.badge}
              </span>
            </div>
          </button>
        )
      })}

      {muscles.length === 0 && (
        <div className="p-4 text-center text-xs text-[var(--label-3)] rounded-xl border border-dashed border-[var(--sep)]">
          عضله‌ای با این فیلتر در برنامه ثبت نشده است.
        </div>
      )}
    </div>
  )
}
