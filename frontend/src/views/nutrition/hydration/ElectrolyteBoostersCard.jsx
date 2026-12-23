import { t } from '@shared/lib/i18n/i18n.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { SMART_SUPPLEMENTS } from '@domains/nutrition/lib/hydration/hydration-model.js'

// The smart booster list: each row is a toggle against the selected day's electrolyte set.
export function ElectrolyteBoostersCard({ hyd, isFa, onToggle }) {
  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <CardHeader
        title={t("Electrolytes & Boosters")}
        icon="sparkles"
        tone="purple"
        size="sm"
        showOpen={false}
        className="!mb-3"
      />

      <div className="flex flex-col gap-2.5">
        {SMART_SUPPLEMENTS.map(item => {
          const isTaken = hyd.electrolytes.includes(item.id)

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isTaken}
              onClick={() => onToggle(item.id)}
              className={`flex w-full cursor-pointer flex-col gap-2 rounded-2xl border p-3.5 text-start transition-all active:scale-[0.99] ${
                isTaken
                  ? 'border-purple-500/40 bg-purple-500/[0.08]'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-purple-500/30'
              }`}
            >
              {/* Row 1: Illustrated Icon + Title + Checkbox */}
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${isTaken ? 'bg-white' : 'bg-white/90 dark:bg-white/10'}`}>
                    <IllustratedIcon name={item.icon || 'pill'} size={26} className="block" />
                  </span>
                  <span className="truncate text-[14px] font-black leading-snug text-[var(--label)]">
                    {isFa ? item.nameFa : item.nameEn}
                  </span>
                </div>

                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-lg border transition-colors ${
                    isTaken
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-transparent'
                  }`}
                >
                  <Icon name="check" size={13} />
                </span>
              </div>

              {/* Row 2: Full-width independent description */}
              <p className="m-0 text-xs leading-relaxed text-[var(--label-2)]">
                {isFa ? item.descFa : item.nameEn}
              </p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
