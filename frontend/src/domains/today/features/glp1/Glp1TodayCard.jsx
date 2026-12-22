import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { isoOf, todayISO as localToday, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { getGlp1Schedule } from '@domains/nutrition/lib/glp1/glp1-schedule.js'
import { calcDailyProteinTarget } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { getGlp1Overview } from '@domains/nutrition/lib/glp1/glp1-overview.js'
import CareFacts from '../CareFacts.jsx'
import { CareSymbol } from '../CareReading.jsx'
import MacroIllustration from '../calories/MacroIllustration.jsx'
import './glp1-today.css'

const amountFormat = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 3 })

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
  const injectionStatus = injected ? `تزریق شمارهٔ ${fa(count)} امروز ثبت شد`
    : slot ? `نوبت تزریق امروز · ${slot.date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`
      : count ? `${activeDrug.brandFa.split(' / ')[0]} · ${fa(count)} تزریق ثبت‌شده در دوره`
        : 'هنوز تزریقی برای این دوره ثبت نشده'

  return (
    <section className="card blue glp1-today relative mb-4 overflow-hidden p-4" dir="rtl" aria-label="همراه درمان GLP-1">
      <CardHeader
        title={<>همراه درمان <bdi dir="ltr">GLP-1</bdi></>}
        icon="glp1Care"
        tone="blue"
        openLabel="مشاهده جزئیات همراه درمان"
        openButtonProps={{ as: Link, to: '/glp1', state: { from: 'today' } }}
      />

      <div className="glp1-status" data-recorded={injected || undefined}>
        <CareSymbol name={injected ? 'log' : slot ? 'clock' : 'cycle'} />
        <span>{injectionStatus}</span>
      </div>

      <CareFacts items={[
        {
          id: 'water',
          label: 'آب امروز',
          icon: <CareSymbol name="glass" />,
          value: amountFormat.format(hydration.total / waterScale),
          caption: (
            <span role="progressbar" aria-label="پیشرفت هدف آب امروز" aria-valuenow={waterProgress}>
              از {amountFormat.format(hydration.target / waterScale)} {waterUnit}
            </span>
          ),
        },
        {
          id: 'protein',
          label: 'پروتئین',
          icon: <MacroIllustration kind="protein" />,
          value: amountFormat.format(todayProtein),
          caption: proteinTarget > 0 ? (
            <span role="progressbar" aria-label="پروتئین"
              aria-valuenow={Math.max(0, Math.min(100, Math.round(todayProtein / proteinTarget * 100)))}>
              از {amountFormat.format(proteinTarget)} گرم
            </span>
          ) : 'گرم',
        },
      ]} />
    </section>
  )
}
