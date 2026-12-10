import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { isoOf, todayISO as localToday, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { getGlp1Schedule } from '@domains/nutrition/lib/glp1/glp1-schedule.js'
import { calcDailyProteinTarget } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { getGlp1Overview } from '@domains/nutrition/index.js'
import NutritionProteinTile from '../nutrition/NutritionProteinTile.jsx'
import NutritionMetricTile from '../nutrition/NutritionMetricTile.jsx'
import WaterGlass3dSvg from '../water-tracker/WaterGlass3dSvg.jsx'

const waterNumber = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 3 })

export default function Glp1TodayCard({ S, todayISO = localToday() }) {
  const now = new Date()
  const { activeDrug, activeInjections, lastShot, hydration, todayProtein, proteinTarget: sharedProteinTarget } = getGlp1Overview(S, todayISO, now)
  const proteinTarget = sharedProteinTarget || calcDailyProteinTarget(S)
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
    <section className="card blue relative mb-4 overflow-hidden p-4" dir="rtl" aria-label="همراه درمان GLP-1">
      <CardHeader
        title={<>همراه درمان <bdi dir="ltr">GLP-1</bdi></>}
        subtitle={subtitle}
        icon="cross"
        tone="blue"
        openLabel="مشاهده جزئیات همراه درمان"
        openButtonProps={{ as: Link, to: '/glp1', state: { from: 'today' } }}
      />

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
