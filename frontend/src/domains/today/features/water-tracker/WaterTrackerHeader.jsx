import { t } from '@shared/lib/i18n/i18n.js'
import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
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
    <CardHeader
      title={t("Hydration")}
      subtitle={subtitle}
      icon="drop"
      tone="blue"
      openLabel={t("View hydration details")}
      openButtonProps={{ as: Link, to: '/hydration' }}
    />
  )
}
