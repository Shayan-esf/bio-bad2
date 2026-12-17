import { t } from '@shared/lib/i18n/i18n.js'
import '../workout-hero.css'

export default function WeekCompletePanel({ isFa }) {
  return (
    <section className="week-complete" aria-label={isFa ? 'برنامه هفتگی کامل شد' : 'Weekly plan completed'}>
      <div className="week-complete-head">
        <div className="week-complete-art" aria-hidden="true">
          <img src="/img/week-complete-medal.png" alt="" width="72" height="72" />
        </div>
        <div className="week-complete-copy">
          <span className="week-complete-label">{isFa ? 'یک هفته کامل' : 'WEEK COMPLETE'}</span>
          <h4>{isFa ? 'همه جلسات این هفته را انجام دادی' : t('All sessions this week are done')}</h4>
        </div>
      </div>
      <p className="week-complete-desc">{isFa
        ? 'برنامه هفتگی‌ات کامل شد؛ دیگه تمرین بیشتری لازم نیست. استراحت کن و ریکاوری.'
        : t('Your weekly plan is complete. No more workouts are needed — rest and recover.')}</p>
    </section>
  )
}
