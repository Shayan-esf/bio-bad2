import MacroBar from './MacroBar.jsx'

export default function CaloriesMacroBars({
  dayTotals,
  targetProtein,
  targetCarbs,
  targetFat,
  targetKcal,
}) {
  return (
    <div className="space-y-2.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
      <MacroBar
        label="پروتئین"
        value={dayTotals?.protein || 0}
        goal={targetProtein}
        color="#38BDF8"
        kcalPerGram={4}
        dayKcal={targetKcal}
      />
      <MacroBar
        label="کربوهیدرات"
        value={dayTotals?.carbs || 0}
        goal={targetCarbs}
        color="#F59E0B"
        kcalPerGram={4}
        dayKcal={targetKcal}
      />
      <MacroBar
        label="چربی"
        value={dayTotals?.fat || 0}
        goal={targetFat}
        color="#A855F7"
        kcalPerGram={9}
        dayKcal={targetKcal}
      />
    </div>
  )
}