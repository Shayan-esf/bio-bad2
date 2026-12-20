import { t } from '@shared/lib/i18n/i18n.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import { getDayRegimen, getPersianDayIndex } from '@domains/nutrition/lib/diet/diet-service.js'

export function WeekDayStrip({ plan, S, selectedIso, onSelectIso, isFa = true }) {
  return (
    <div className="mb-4">
      <DateStrip
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        S={S}
        tone="emerald"
        icon="calendar"
        title={t("Daily meal plan")}
        showBiofeedback={false}
        disableFutureDates={false}
        renderDayIndicator={day => {
          const dayIdx = getPersianDayIndex(day.iso)
          const data = getDayRegimen(plan, dayIdx)
          const hasMeals = Object.values(data?.meals || {}).some(items => Array.isArray(items) && items.length)
          if (!hasMeals) return <span className="h-1.5 w-1.5" />
          return (
            <span
              className={`h-1.5 w-1.5 rounded-full ${day.isSelected ? 'bg-white' : 'bg-emerald-500'}`}
            />
          )
        }}
      />
    </div>
  )
}
