import { Link } from 'react-router-dom'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { isoOf, todayISO as localToday, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { getGlp1Schedule } from '@domains/nutrition/lib/glp1/glp1-schedule.js'
import { calcDailyProteinTarget, getNutritionDayLog } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { getGlp1Overview } from '@domains/nutrition/index.js'
import NutritionProteinTile from '../nutrition/NutritionProteinTile.jsx'
import NutritionMetricTile from '../nutrition/NutritionMetricTile.jsx'
import WaterGlass3dSvg from '../water-tracker/WaterGlass3dSvg.jsx'

const waterNumber = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 3 })

export default function Glp1TodayCard({ S, todayISO = localToday() }) {
  const now = new Date()
  const { activeDrug, activeInjections, lastShot, hydration } = getGlp1Overview(S, todayISO, now)
  const todayProtein = Math.round(getNutritionDayLog(S, todayISO).protein || 0)
  const proteinTarget = calcDailyProteinTarget(S)
  const { today } = getGlp1Schedule(S?.glp1, now)
  const slot = today?.day === todayISO ? today : null
  const injected = slot?.completed || (lastShot && isoOf(new Date(lastShot.date)) === todayISO)
  const count = activeInjections.length
  const waterProgress = Math.min(100, hydration.pct)
  const waterScale = hydration.target >= 1000 ? 1000 : 1
  const waterUnit = waterScale === 1000 ? 'لیتر' : 'میلی‌لیتر'
  const subtitle = injected ? `تزریق شمارهٔ ${fa(count)} امروز ثبت شد`
    : slot ? `نوبت تزریق امروز · ${slot.date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`
      : count ? `${activeDrug.brandFa.split(' / ')[0]} · ${fa(count)} تزریق ثبت‌شده در دوره`
        : 'هنوز تزریقی برای این دوره ثبت نشده'

  return (
    <section className="card blue relative mb-4 overflow-hidden p-4" dir="rtl" aria-label="همیار بیومتابولیک GLP-1">
      <header className="relative flex items-center gap-2.5">
        <CardIcon name="cross" tone="blue" size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-sm font-black text-(--label)">همیار بیومتابولیک <bdi dir="ltr">GLP-1</bdi></h3>
          <p className="m-0 mt-0.5 text-xs leading-relaxed text-(--label-2)">{subtitle}</p>
        </div>
        <CardOpenButton
          as={Link}
          to="/glp1"
          state={{ from: 'today' }}
          className="shrink-0"
          label="مشاهده جزئیات همیار"
        />
      </header>

      <div className="relative mt-3 grid grid-cols-2 gap-2.5">
        <NutritionMetricTile label="آب امروز" visual={<WaterGlass3dSvg size={42} fillPct={waterProgress} />}
          amount={waterNumber.format(hydration.total / waterScale)}
          unitLabel={`از ${waterNumber.format(hydration.target / waterScale)} ${waterUnit}`}
          progress={waterProgress} progressLabel="پیشرفت هدف آب امروز" fillClass="bg-blue-500"
          status={hydration.isMet ? 'هدف تکمیل شد' : hydration.total === 0 ? 'هنوز ثبت نشده' : null} />
        <NutritionProteinTile isFa proteinConsumed={todayProtein} targetProtein={proteinTarget}
          proteinPct={proteinTarget > 0 ? Math.round(todayProtein / proteinTarget * 100) : 0} />
      </div>
    </section>
  )
}
