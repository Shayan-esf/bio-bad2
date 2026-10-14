import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadOfWeeklyPlan, rankOf, MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

const PLAN_VOLUME_ROWS = 5

export default function WeeklyPlanVolume({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const [all, setAll] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const load = loadOfWeeklyPlan(S)
  const muscles = rankOf(load).worked
  const shown = all ? muscles : muscles.slice(0, PLAN_VOLUME_ROWS)
  const max = muscles.length ? load[muscles[0]] : 0
  const totalSets = Math.round(Object.values(load).reduce((sum, v) => sum + v, 0) * 10) / 10
  const hasData = muscles.length > 0 && totalSets > 0

  return (
    <div className="card card-activity card-spec" id="weekly-volume" data-weekly-muscle-volume>
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle mint">
            <Icon name="layers" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>{isFa ? 'برنامه‌ریزی حجم عضلانی هفتگی' : t('Weekly muscle volume')}</h2>
            <div className="card-spec-sub">{isFa ? 'توزیع هدف‌گذاری ست‌های تمرینی در طول هفته' : t('Sets programmed across all weekday routines and rotations.')}</div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={() => nav('/plan')}
          aria-label={t('Plan')}
          type="button"
        >
          <span className="sr-only">{t('Plan')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val">
          {hasData ? (isFa ? toPersianDigits(totalSets) : totalSets) : '۰'}
          <span className="card-spec-unit"> {isFa ? 'ست در هفته' : t('sets / wk')}</span>
        </div>
        <div className="card-spec-badge green">
          <span className="card-spec-dot" />
          {hasData ? (isFa ? `${toPersianDigits(muscles.length)} عضله هدف` : `${muscles.length} targets`) : (isFa ? 'بدون برنامه' : t('No target'))}
        </div>
      </div>
      <div className="card-spec-metric-desc">
        {hasData
          ? (isFa ? `برنامه‌ریزی شده در روتین‌های روزانه و الگوهای چرخشی` : t('Programmed in weekday routines and active rotations.'))
          : (isFa ? 'هنوز تمرینی برای روزهای هفته اختصاص داده نشده است.' : t('No routines assigned to your schedule yet.'))}
      </div>

      {hasData ? (
        <div className="card-spec-chart card-plan-vol-chart">
          <div className="plan-vol-bars-preview">
            {shown.map(muscle => {
              const sets = Math.round((load[muscle] || 0) * 10) / 10
              const pct = max > 0 ? Math.round((sets / max) * 100) : 0
              return (
                <div key={muscle} className="plan-vol-bar-row">
                  <div className="plan-vol-bar-meta">
                    <span className="plan-vol-bar-name">{t(MUSCLE_NAME[muscle])}</span>
                    <span className="plan-vol-bar-val">
                      {isFa ? toPersianDigits(sets) : sets} <span className="dim">{isFa ? 'ست' : t('sets')}</span>
                    </span>
                  </div>
                  <div className="plan-vol-bar-track">
                    <div
                      className="plan-vol-bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          {muscles.length > PLAN_VOLUME_ROWS && (
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <button
                type="button"
                className="plan-vol-toggle-btn"
                onClick={() => setAll(v => !v)}
              >
                <span>{all ? (isFa ? 'نمایش کمتر' : t('Show less')) : (isFa ? `نمایش همه (${toPersianDigits(muscles.length)} عضله)` : t('Show all ({0})', muscles.length))}</span>
                <Icon name={all ? 'chevronUp' : 'chevronDown'} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card-spec-empty">
          <div className="card-spec-empty-icon">
            <Icon name="layers" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'حجم تمرینی ثبت نشده' : t('No planned volume')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa ? 'با تنظیم روتین‌ها و روزهای تمرینی در صفحه برنامه، توزیع حجم عضلانی شما در اینجا محاسبه و نمایش داده می‌شود.' : t('Assign routines to days in your Plan to see weekly muscle volume distribution.')}
          </div>
          <button className="card-spec-empty-btn" onClick={() => nav('/plan')} type="button">
            <Icon name="calendar" />
            <span>{isFa ? 'رفتن به صفحه برنامه' : t('Go to Plan')}</span>
          </button>
        </div>
      )}

      {/* Action awareness bar */}
      {hasData && (
        <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
            onClick={() => nav('/plan')}
          >
            <Icon name="calendar" style={{ fontSize: 13 }} />
            <span>{isFa ? 'مدیریت و ویرایش برنامه' : t('Plan')}</span>
          </button>
        </div>
      )}

      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {hasData
            ? (muscles.length >= 2
                ? (isFa
                    ? `حجم عضلانی هفتگی شما توزیع مناسبی دارد؛ بیشترین تمرکز روی عضلات ${t(MUSCLE_NAME[muscles[0]])} و ${t(MUSCLE_NAME[muscles[1]])} قرار گرفته است.`
                    : t('Weekly volume is well-distributed; highest focus is on {0} and {1}.', t(MUSCLE_NAME[muscles[0]]), t(MUSCLE_NAME[muscles[1]])))
                : (isFa
                    ? `بیشترین تمرکز هفتگی روی عضلات ${t(MUSCLE_NAME[muscles[0]])} متمرکز شده است.`
                    : t('Highest focus is on {0}.', t(MUSCLE_NAME[muscles[0]]))))
            : (isFa
                ? 'با اختصاص روتین‌ها به روزهای هفته، هوش تحلیلی برنامه تعادل و حجم عضلات را ارزیابی خواهد کرد.'
                : t('Assign routines to days to unlock muscle balance insights.'))}
        </span>
      </div>
    </div>
  )
}
