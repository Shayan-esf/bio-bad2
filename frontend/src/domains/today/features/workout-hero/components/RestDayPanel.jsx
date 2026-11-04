import { t } from '@shared/lib/i18n/i18n.js'

export default function RestDayPanel({ isFa }) {
  return (
    <p className="text-xs text-[var(--label-2)] leading-relaxed mb-3.5 m-0">
      {isFa
        ? 'امروز در برنامه شما تمرینی نیست؛ زمان مناسب برای استراحت و ریکاوری عضلات.'
        : t('No workout scheduled for today. Time for rest and muscle recovery.')}
    </p>
  )
}
