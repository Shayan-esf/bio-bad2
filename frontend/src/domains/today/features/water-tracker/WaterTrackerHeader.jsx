import { Link } from 'react-router-dom'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const PACING_LABEL = {
  completed: { fa: 'هدف تکمیل شد', en: 'Goal met' },
  ahead: { fa: 'پیشرو از برنامه', en: 'Ahead of pace' },
  on_track: { fa: 'روی ریتم استاندارد', en: 'On track' },
  behind: { fa: 'عقب از ریتم امروز', en: 'Behind pace' },
}

export default function WaterTrackerHeader({
  isFa,
  hyd,
  pacing,
  avgLiters,
}) {
  const paceText = PACING_LABEL[pacing?.status || 'on_track']
  const hasLogs = hyd.total > 0
  const targetLiters = Math.round(((hyd?.target || 2500) / 1000) * 10) / 10

  const subtitle = hasLogs
    ? (isFa
        ? `${paceText.fa}${avgLiters != null ? ` · میانگین ${toPersianDigits(avgLiters)}L` : ''}`
        : `${paceText.en}${avgLiters != null ? ` · Avg ${avgLiters}L` : ''}`)
    : (isFa
        ? `هدف امروز: ${toPersianDigits(targetLiters)} لیتر`
        : `Today's goal: ${targetLiters}L`)

  return (
    <header className="flex items-center justify-between gap-2.5">
      <CardIcon name="drop" tone="blue" size="md" />
      <div className="min-w-0 flex-1 text-start">
        <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
          {isFa ? 'مصرف آب و هیدراتاسیون' : 'Water & Hydration'}
        </h3>
        <p className="m-0 mt-0.5 text-start text-xs leading-relaxed text-[var(--label-2)]">
          {subtitle}
        </p>
      </div>

      <CardOpenButton
        as={Link}
        to="/hydration"
        size="sm"
        label={isFa ? 'جزئیات مصرف آب' : 'View hydration details'}
      />
    </header>
  )
}
