import { t } from '@shared/lib/i18n/i18n.js'
import '../workout-hero.css'

export default function WeekCompletePanel({ isFa }) {
  return (
    <section className="week-complete" aria-label={t("Weekly plan completed")}>
      <div className="week-complete-head">
        <div className="week-complete-art" aria-hidden="true">
          <img src="/img/week-complete-medal.webp" alt="" width="72" height="72" />
        </div>
        <div className="week-complete-copy">
          <span className="week-complete-label">{t("WEEK COMPLETE")}</span>
          <h4>{t("All sessions this week are done")}</h4>
        </div>
      </div>
      <p className="week-complete-desc">{isFa
        ? 'برنامه هفتگی‌ات کامل شد؛ دیگه تمرین بیشتری لازم نیست. استراحت کن و ریکاوری.'
        : t('Your weekly plan is complete. No more workouts are needed — rest and recover.')}</p>
    </section>
  )
}
