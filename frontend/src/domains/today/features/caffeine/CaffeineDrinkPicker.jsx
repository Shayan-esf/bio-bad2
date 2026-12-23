import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { CAFFEINE_KINDS, DEFAULT_CAFFEINE_DRINKS } from '../../../nutrition/lib/caffeine/caffeine.js'

const DRINK_ART = new Set([
  'espresso',
  'double_espresso',
  'latte',
  'brew',
  'americano',
  'pre_workout',
  'tea_black',
  'tea_green',
  'energy',
  'cola',
  'dark_chocolate',
  'decaf',
])

export default function CaffeineDrinkPicker({ isFa, selectedDrinkId, handleSelectDrink }) {
  return (
    <div className="mb-4">
      <label className="mb-2 block text-[11.5px] font-bold text-[var(--label-2)]">
        {t("Popular Drinks & Supplements")}
      </label>
      <div className="flex flex-col gap-2">
        {DEFAULT_CAFFEINE_DRINKS.map(drink => {
          const active = drink.id === selectedDrinkId
          const isPreWorkout = drink.kind === 'pre_workout'
          const iconName = CAFFEINE_KINDS[drink.kind]?.icon || 'coffee'
          const artSrc = DRINK_ART.has(drink.id)
            ? `${import.meta.env.BASE_URL}img/caffeine-icons/${drink.id}.webp`
            : null
          return (
            <button
              key={drink.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectDrink(drink)}
              className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-start transition-all active:scale-[0.99] ${
                active
                  ? 'border-[#A77450] bg-[#A77450]/12 shadow-xs'
                  : isPreWorkout
                    ? 'border-amber-500/20 bg-amber-500/[0.06] hover:border-amber-500/40'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-[#A77450]/40'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/90 p-0.5 shadow-xs dark:bg-white/10">
                  {artSrc ? (
                    <img
                      src={artSrc}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <IllustratedIcon name={iconName} size={26} className="block" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={`truncate text-[13px] ${active ? 'font-black text-[#8a5a38] dark:text-[#e3b896]' : 'font-bold text-[var(--label)]'}`}>
                    {isFa ? drink.name : (drink.enName || drink.name)}
                  </div>
                  <div className="truncate text-[10.5px] text-[var(--label-3)]">
                    {drink.serving}
                  </div>
                </div>
              </div>
              <bdi
                dir="ltr"
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black tabular-nums ${
                  active
                    ? 'bg-[#A77450] text-white'
                    : 'bg-black/[0.05] text-[var(--label-2)] dark:bg-white/[0.08]'
                }`}
              >
                {isFa ? toPersianDigits(drink.mg) : drink.mg} mg
              </bdi>
            </button>
          )
        })}
      </div>
    </div>
  )
}