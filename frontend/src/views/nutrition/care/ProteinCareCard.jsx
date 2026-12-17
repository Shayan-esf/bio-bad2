import CareFacts from '@domains/today/features/CareFacts.jsx'
import CareArt from './CareArt.jsx'
import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
} from '@domains/nutrition/lib/nutrition/nutrition.js'

export default function ProteinCareCard({ S, todayISO, isFa }) {
  const targetProtein = calcDailyProteinTarget(S) || 160
  const targetCreatine = S?.nutrition?.targets?.creatineTarget || 5
  const dayLog = getNutritionDayLog(S, todayISO)
  const protein = dayLog?.protein || 0
  const creatine = dayLog?.creatine || 0
  const vitaminsCount = (dayLog?.vitamins || []).length
  const suppsCount = (dayLog?.medicalSupplements || []).length
  const pct = Math.min(100, Math.round((protein / Math.max(1, targetProtein)) * 100))
  const fmt = v => (isFa ? toPersianDigits(String(Math.round(v))) : String(Math.round(v)))

  return (
    <section
      className="card blue relative isolate mb-4 overflow-hidden p-4"
      data-tone="blue"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'پروتئین و مکمل‌های ورزشی' : 'Protein & Supplements'}
    >
      <CardHeader
        title={isFa ? 'پروتئین و مکمل‌ها' : 'Protein & Supplements'}
        subtitle={protein > 0
          ? (isFa ? `${fmt(pct)}٪ از هدف روزانه` : `${pct}% of daily goal`)
          : (isFa ? 'پروتئین، کراتین و ویتامین' : 'Protein, creatine & vitamins')}
        icon="proteinFood"
        tone="blue"
        openLabel={isFa ? 'ورود و ثبت' : 'Open'}
        openButtonProps={{ as: Link, to: '/nutrition' }}
      />

      <div className="care-feature">
        <div>
          <strong>{fmt(protein)}</strong>
          <span>{isFa ? `از ${fmt(targetProtein)} گرم پروتئین` : `of ${fmt(targetProtein)} g protein`}</span>
          <div className="care-meter" role="progressbar" aria-valuenow={pct}
            aria-label={isFa ? 'پیشرفت پروتئین روزانه' : 'Daily protein progress'}>
            <div style={{ width: `${pct}%` }} />
          </div>
        </div>
        <CareArt kind="shaker" progress={pct} />
      </div>
      <CareFacts items={[
        { id: 'creatine', label: isFa ? 'کراتین (گرم)' : 'Creatine (g)', icon: <CareArt kind="scoop" />,
          value: <bdi dir="ltr">{fmt(creatine)}/{fmt(targetCreatine)}</bdi> },
        { id: 'vitamins', label: isFa ? 'ویتامین‌ها' : 'Vitamins', icon: <CareArt kind="vitamin" />, value: fmt(vitaminsCount) },
        { id: 'supplements', label: isFa ? 'مکمل‌ها' : 'Supplements', icon: <CareArt kind="capsule" />, value: fmt(suppsCount) },
      ]} />
    </section>
  )
}
