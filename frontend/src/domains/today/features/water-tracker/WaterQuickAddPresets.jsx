import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useLogFeedback } from '@shared/hooks/useLogFeedback.js'

const BASE_PRESETS = [
  { amount: 250, type: 'glass', icon: 'cup', fa: 'لیوان', en: 'Glass', primary: true },
  { amount: 500, type: 'bottle_sm', icon: 'drop', fa: 'بطری', en: 'Bottle', primary: false },
  { amount: 750, type: 'shaker', icon: 'dumbbell', fa: 'شیکر', en: 'Shaker', primary: false },
]

export default function WaterQuickAddPresets({
  isFa,
  defaultCupMl = 250,
  hasLogs = false,
  handleQuickAdd,
  handleQuickUndo,
}) {
  const feedback = useLogFeedback(900)
  const presets = BASE_PRESETS.map((p, idx) =>
    idx === 0 && Number(defaultCupMl) >= 100 ? { ...p, amount: Number(defaultCupMl) } : p
  )

  return (
    <div className="mt-3 flex items-center gap-1.5">
      <div className="grid flex-1 grid-cols-3 gap-1.5">
        {presets.map(p => {
          const justLogged = feedback.isActive(p.type)
          return (
            <button
              key={p.type}
              type="button"
              data-logged={justLogged ? 'true' : undefined}
              onClick={e => {
                handleQuickAdd(
                  e,
                  p.amount,
                  p.type,
                  isFa ? `${p.fa} آب` : `${p.en} of water`
                )
                feedback.trigger(p.type)
              }}
              className={`flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-black transition-all duration-200 active:scale-[0.95] ${
                justLogged
                  ? 'border border-emerald-500 bg-emerald-500 text-white ring-2 ring-emerald-500/30 shadow-xs'
                  : p.primary
                    ? 'bg-sky-600 text-white shadow-xs hover:bg-sky-700'
                    : 'border border-sky-500/20 bg-sky-500/10 text-sky-700 hover:bg-sky-500/15 dark:text-sky-300'
              }`}
            >
              <Icon name={justLogged ? 'check' : p.icon} size={13} />
              <span className="truncate">{isFa ? p.fa : p.en}</span>
              <span className="text-[10px] font-bold opacity-85 tabular-nums">
                {justLogged ? '' : `+${isFa ? toPersianDigits(p.amount) : p.amount}`}
              </span>
            </button>
          )
        })}
      </div>

      {hasLogs && handleQuickUndo && (
        <button
          type="button"
          onClick={handleQuickUndo}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/5 bg-black/[0.04] text-[var(--label-2)] transition-colors hover:bg-black/[0.08] hover:text-[var(--label)] active:scale-[0.97] dark:border-white/10 dark:bg-white/[0.06]"
          title={t("Undo last")}
          aria-label={t("Undo last water log")}
        >
          <Icon name="arrowPath" size={14} />
        </button>
      )}
    </div>
  )
}
