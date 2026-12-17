import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { Flame } from '../../components/HealthScenes.jsx'
import './energy-details.css'

/**
 * Reusable daily energy telemetry sections shared between Health's EnergyDetailsView
 * and Stats' WorkoutBurnDetail (everything except the DateStrip calendar).
 */
export default function EnergyDailySections({
  days,
  day,
  date,
  loading,
  failed,
  refresh,
  mode,
  isFa,
  onSelectDate,
  showHistoryLink = true,
  showFoodDiaryLink = true,
  showHero = true,
}) {
  const t = (fa, en) => (isFa ? fa : en)
  const locale = t('fa-IR', 'en')
  const fmt = (n) => (n == null ? '—' : Math.round(n).toLocaleString(locale))
  const dateLabel = (iso, options) => new Date(iso + 'T12:00:00').toLocaleDateString(locale, options)

  const { active, rest, total, goal, source, rows } = day
  const pct = active == null ? 0 : Math.floor((active * 100) / goal)
  const known = days.filter((d) => d.active != null)
  const mean = known.length ? known.reduce((sum, d) => sum + d.active, 0) / known.length : null
  const max = Math.max(goal, ...known.map((d) => d.active))
  const unit = t('کالری', 'kcal')
  const demo = t('دادهٔ نمونه', 'Sample data')

  const sourceName = {
    device:
      day.provider === 'healthkit'
        ? 'Apple Health'
        : day.provider === 'health-connect'
        ? 'Health Connect'
        : t('پایشگر سلامت', 'Health tracker'),
    synced: t('آخرین همگام‌سازی', 'Synced tracker'),
    app: t('فعالیت‌های بیوپاد', 'BioPad activities'),
    steps: t('برآورد از گام‌ها', 'Step estimate'),
  }[source]

  const activeLabel = day.estimated
    ? t('کالری فعال تخمینی', 'Estimated active kcal')
    : t('کالری فعال', 'Active kcal')

  const sourceNote = t(
    'اگر پایشگر کالری فعال روز را گزارش کند، تمرین‌ها را دوباره به آن اضافه نمی‌کنیم. بدون این گزارش، مقدار بزرگ‌تر بین فعالیت‌های ثبت‌شده و برآورد گام‌ها نمایش داده می‌شود تا پیاده‌روی دو بار حساب نشود.',
    'Daily active energy from your tracker takes priority. Otherwise we use the larger of logged activity and the step estimate to avoid counting the same walk twice.'
  )

  return (
    <>
      {failed && (
        <button type="button" className="ed-retry" onClick={refresh}>
          {t('بخشی از داده‌ها دریافت نشد. تلاش دوباره', 'Some data could not be loaded. Retry')}
        </button>
      )}

      {showHero && (
        <section className="ed-hero" aria-busy={loading}>
          <div className="ed-main">
            <div>
              <span>
                {mode === 'sample' ? demo + ' · ' : ''}
                {activeLabel}
              </span>
              <strong>{loading ? '…' : fmt(active)}</strong>
              <span>
                {loading
                  ? t('در حال دریافت…', 'Loading…')
                  : active == null
                  ? t('هنوز فعالیتی ثبت نشده', 'No activity recorded')
                  : fmt(pct) + t('٪ از هدف ', '% of ') + fmt(goal) + ' ' + unit}
              </span>
            </div>
            <Flame percent={Math.min(100, pct)} />
          </div>
          <div
            className="ed-meter"
            role="progressbar"
            aria-label={activeLabel}
            aria-valuenow={active == null ? undefined : Math.min(100, pct)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ width: (loading ? 0 : Math.min(100, pct)) + '%' }} />
          </div>
          {!loading && active != null && (
            <p>
              {active >= goal
                ? t('هدف روز تکمیل شد', 'Daily goal met')
                : fmt(goal - active) + t(' کالری تا هدف روز', ' kcal to go')}
            </p>
          )}
          {!loading && total != null && (
            <div className="ed-totals">
              {rest != null && (
                <span>
                  {t('انرژی استراحت', 'Resting energy')}
                  <b>{fmt(rest)}</b>
                </span>
              )}
              <span>
                {t('کل کالری سوزانده‌شده', 'Total energy burned')}
                <b>{fmt(total)}</b>
              </span>
            </div>
          )}
        </section>
      )}

      <section className="ed-panel">
        <header>
          <h2>{t('روند هفت‌روزه', 'Seven-day trend')}</h2>
          <span>
            {t('میانگین', 'Average')} {loading ? '…' : fmt(mean)}
          </span>
        </header>
        <div className="ed-week">
          {days.map((d) => (
            <button
              key={d.date}
              type="button"
              aria-pressed={date === d.date}
              aria-label={
                dateLabel(d.date, { day: 'numeric', month: 'long' }) + ' · ' + fmt(d.active) + ' ' + unit
              }
              onClick={() => onSelectDate(d.date)}
            >
              <b>{loading ? '…' : fmt(d.active)}</b>
              <span>
                <i
                  style={{
                    height: !loading && d.active ? Math.max(3, (d.active / max) * 100) + '%' : '0%',
                  }}
                />
              </span>
              {dateLabel(d.date, { weekday: 'narrow' })}
            </button>
          ))}
        </div>
        {known.length > 0 && !loading ? (
          <footer>
            {t('روزهای رسیدن به هدف', 'Goal days')}{' '}
            <b>
              {fmt(known.filter((d) => d.active >= d.goal).length)} {t('از', 'of')} {fmt(known.length)}
            </b>{' '}
            {t('روز دارای داده', 'recorded days')}
          </footer>
        ) : (
          <footer>
            {loading
              ? t('در حال دریافت…', 'Loading…')
              : t('هنوز داده‌ای برای این هفته نداریم', 'No readings this week')}
          </footer>
        )}
      </section>

      <section className="ed-panel">
        <header>
          <h2>{t('فعالیت‌ها و تمرین‌ها', 'Activity & workouts')}</h2>
          <span>
            {fmt(rows.length)} {t('ثبت', 'logs')}
          </span>
        </header>
        {rows.map((row, i) => {
          const item = (
            <>
              <i>
                <Icon name="dumbbell" size={20} />
              </i>
              <div>
                <b>{row.name || t('تمرین', 'Workout')}</b>
                <small>
                  {[
                    row.time
                      ? new Date(row.time).toLocaleTimeString(locale, {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false,
                        })
                      : null,
                    row.minutes ? fmt(row.minutes) + t(' دقیقه', ' min') : null,
                    row.imported,
                    row.estimated ? t('تخمینی', 'Estimate') : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </div>
              <strong>
                {fmt(row.kcal)} <small>{unit}</small>
              </strong>
              {row.report != null && <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />}
            </>
          )
          return row.report != null ? (
            <Link key={i} className="ed-entry" to={'/workout/detail/' + encodeURIComponent(row.report)}>
              {item}
            </Link>
          ) : (
            <div key={i} className="ed-entry">
              {item}
            </div>
          )
        })}
        {!rows.length && (
          <p>{t('برای این روز تمرینی در بیوپاد ثبت نشده است.', 'No BioPad workouts for this day.')}</p>
        )}
        {showHistoryLink && mode === 'live' && (
          <Link className="ed-link" to="/history">
            {t('تاریخچه تمرین‌ها', 'Workout history')}
          </Link>
        )}
      </section>

      <section className="ed-panel">
        <header>
          <h2>{t('منبع کالری فعال', 'Active energy source')}</h2>
          {mode === 'live' && (
            <button type="button" onClick={refresh} disabled={loading}>
              {t('به‌روزرسانی', 'Refresh')}
            </button>
          )}
        </header>
        {[
          [
            'sensor',
            ['device', 'synced'].includes(source) ? sourceName : t('پایشگر سلامت', 'Tracker'),
            day.sensor,
          ],
          ['app', t('مجموع ثبت‌های بیوپاد', 'BioPad logs'), day.workouts],
          [
            'steps',
            t('برآورد از گام‌ها', 'Step estimate') + (day.steps != null ? ' · ' + fmt(day.steps) : ''),
            day.stepBurn,
          ],
        ].map(([key, name, value]) => {
          const used =
            !loading && (key === source || (key === 'sensor' && ['device', 'synced'].includes(source)))
          return (
            <div key={key} className="ed-source" data-used={used}>
              <span>{name}</span>
              {used && <small>{t('مبنای گزارش', 'Used')}</small>}
              <b>{loading ? '…' : fmt(value)}</b>
            </div>
          )
        })}
        <p>{sourceNote}</p>
        {rows.some((r) => r.estimated) && (
          <p>
            {t(
              'اگر کالری تمرین ثبت نشده باشد، دقیقه‌های تمرین را مانند کالری‌شمار بیوپاد در ۶٫۵ ضرب می‌کنیم.',
              'When kcal are missing, the BioPad counter estimates 6.5 kcal per logged minute.'
            )}
          </p>
        )}
        {showFoodDiaryLink && (
          <Link className="ed-link" to="/calories">
            {t('رفتن به کالری‌شمار غذا', 'Open food diary')}
          </Link>
        )}
      </section>
    </>
  )
}
