import { useMemo, useState } from 'react'

import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { t, tn, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setLabel } from '@domains/workout/lib/history/history.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { exerciseHistory } from '@domains/exercises/lib/exercise-history.js'
import Icon from '@shared/ui/Icon.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'

const INITIAL_VISIBLE = 1

export function ExerciseDetailHistory({ ex, onAddToRoutine }) {
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)
  const h = useMemo(() => exerciseHistory(st, ex.id), [st.workouts, st.dbLoad, ex.id])
  const [curve, setCurve] = useState('top')
  const [expanded, setExpanded] = useState(false)

  const unit = h.metric === 'weight'
    ? st.unit
    : h.metric === 'reps'
      ? t('reps')
      : h.metric === 'sec'
        ? 's'
        : t('min')

  const e1Best = useMemo(() => Math.max(0, ...h.e1rmPoints.map(p => p.y)), [h.e1rmPoints])
  const onE1 = curve === 'e1rm' && h.e1rmPoints.length >= 2

  const latest = h.sessions[0] || null
  const prev = h.sessions[1] || null
  const delta = latest?.value != null && prev?.value != null && latest.value > 0 && prev.value > 0
    ? Math.round((latest.value - prev.value) * 10) / 10
    : null

  const visibleSessions = expanded ? h.sessions : h.sessions.slice(0, INITIAL_VISIBLE)
  const remaining = Math.max(0, h.sessions.length - INITIAL_VISIBLE)
  const speedUnit = speedUnitOf(st)

  return (
    <section
      className="exdetail-history-section"
      aria-label={isFa ? 'تاریخچه تمرین' : t('Exercise history')}
    >
      <details className="exdetail-history-details" open>
        <summary className="exdetail-history-summary">
          <span className="exdetail-card-ico" aria-hidden="true">
            <Icon name="history" size={18} />
          </span>
          <span className="exdetail-card-title">
            {isFa ? 'تاریخچه تمرین' : t('Exercise history')}
          </span>
          {h.total > 0 && (
            <span className="exdetail-history-count">
              {tn('{0} session', '{0} sessions', h.total)}
            </span>
          )}
          <span className="exdetail-card-chev" aria-hidden="true">
            <Icon name="chevronDown" size={16} />
          </span>
        </summary>

        <div className="exdetail-history-body">
          {!h.total ? (
        <div className="exdetail-history-empty">
          <div className="exdetail-history-empty-ico" aria-hidden="true">
            <Icon name="history" size={20} />
          </div>
          <div className="exdetail-history-empty-body">
            <div className="exdetail-history-empty-title">
              {isFa ? 'هنوز جلسه‌ای برای این حرکت ثبت نشده' : t('No sessions logged yet')}
            </div>
            <div className="exdetail-history-empty-sub">
              {isFa
                ? 'پس از اولین تمرین، نمودار روند پیشرفت، رکوردها و جزئیات ست‌های قبلی شما اینجا نمایش داده می‌شود.'
                : 'Log your first session to see your progress curve, personal records, and recent sets here.'}
            </div>
          </div>
          {onAddToRoutine && (
            <Button size="sm" icon="plus" onClick={onAddToRoutine}>
              {t('Add to my plan')}
            </Button>
          )}
        </div>
      ) : (
        <div className="exdetail-history-card">
          {/* Quick KPI strip */}
          <div className="exdetail-history-kpis">
            <div className="exdetail-history-kpi">
              <span className="exdetail-history-kpi-label">
                <Icon name="trophy" size={12} className="exdetail-kpi-trophy" />
                <span>{isFa ? 'بهترین رکورد' : t('Best')}</span>
              </span>
              <b className="exdetail-history-kpi-val accent">
                <bdi>{h.best > 0 ? `${fmtNum(h.best)} ${unit}` : '–'}</bdi>
              </b>
            </div>

            {e1Best > 0 && h.metric === 'weight' ? (
              <div className="exdetail-history-kpi">
                <span className="exdetail-history-kpi-label">
                  <Icon name="calculator" size={12} />
                  <span>{t('Est. 1RM')}</span>
                </span>
                <b className="exdetail-history-kpi-val">
                  <bdi>{fmtNum(e1Best)} {st.unit}</bdi>
                </b>
              </div>
            ) : (
              <div className="exdetail-history-kpi">
                <span className="exdetail-history-kpi-label">
                  <Icon name="clock" size={12} />
                  <span>{isFa ? 'آخرین جلسه' : t('Last')}</span>
                </span>
                <b className="exdetail-history-kpi-val">
                  <bdi>{latest?.value > 0 ? `${fmtNum(latest.value)} ${unit}` : fmtDate(latest.d, true)}</bdi>
                </b>
              </div>
            )}

            {delta !== null ? (
              <div className="exdetail-history-kpi">
                <span className="exdetail-history-kpi-label">
                  <Icon
                    name={delta > 0 ? 'trendingUp' : delta < 0 ? 'trendingDown' : 'trendingFlat'}
                    size={12}
                  />
                  <span>{isFa ? 'نسبت به قبل' : 'vs previous'}</span>
                </span>
                <b className={
                  'exdetail-history-kpi-val ' +
                  (delta > 0 ? 'trend-up' : delta < 0 ? 'trend-down' : 'trend-flat')
                }>
                  <bdi>{delta > 0 ? '+' : ''}{fmtNum(delta)} {unit}</bdi>
                </b>
              </div>
            ) : latest?.volume > 0 ? (
              <div className="exdetail-history-kpi">
                <span className="exdetail-history-kpi-label">
                  <Icon name="barbell" size={12} />
                  <span>{t('Volume')}</span>
                </span>
                <b className="exdetail-history-kpi-val">
                  <bdi>{fmtVol(latest.volume, st.unit)}</bdi>
                </b>
              </div>
            ) : (
              <div className="exdetail-history-kpi">
                <span className="exdetail-history-kpi-label">
                  <Icon name="calendar" size={12} />
                  <span>{t('Sessions')}</span>
                </span>
                <b className="exdetail-history-kpi-val">
                  <bdi>{isFa ? toPersianDigits(h.total) : h.total}</bdi>
                </b>
              </div>
            )}
          </div>

          {/* Progress curve */}
          {h.points.length >= 2 && (
            <div className="exdetail-history-chart-wrap">
              {h.e1rmPoints.length >= 2 && h.metric === 'weight' && (
                <Segmented
                  className="seg-range exdetail-history-seg"
                  value={curve}
                  onChange={setCurve}
                  options={[
                    { value: 'top', label: t('Top set') },
                    { value: 'e1rm', label: t('Est. 1RM') },
                  ]}
                />
              )}
              <div className="exdetail-history-chart">
                <LineChart
                  points={onE1 ? h.e1rmPoints : h.points}
                  h={112}
                  unit={onE1 ? st.unit : unit}
                  color="var(--blue)"
                />
              </div>
            </div>
          )}

          {/* Recent sessions list */}
          <div className="exdetail-history-sessions">
            {visibleSessions.map(s => (
              <div key={s.id} className="exdetail-history-row">
                <div className="exdetail-history-row-head">
                  <div className="exdetail-history-row-date">
                    <span>{fmtDate(s.d, true)}</span>
                    {s.pr && (
                      <span className="pr">
                        <Icon name="trophy" size={11} />
                        PR
                      </span>
                    )}
                  </div>
                  {s.value != null && s.value > 0 && (
                    <b className="exdetail-history-row-val accent">
                      <bdi>{fmtNum(s.value)} {unit}</bdi>
                    </b>
                  )}
                </div>

                <div className="exdetail-history-sets">
                  {s.sets.map((x, idx) => (
                    <span key={idx} className="exdetail-set-chip">
                      <bdi>{setLabel(ex.id, x, s.target, speedUnit)}</bdi>
                    </span>
                  ))}
                </div>

                {(s.volume > 0 || s.e1rm != null) && (
                  <div className="exdetail-history-row-meta">
                    {s.volume > 0 && (
                      <span>{t('Volume')} <bdi>{fmtVol(s.volume, st.unit)}</bdi></span>
                    )}
                    {s.volume > 0 && s.e1rm != null && <span aria-hidden="true">·</span>}
                    {s.e1rm != null && (
                      <span>{t('Est. 1RM')} <bdi>{fmtNum(s.e1rm)} {st.unit}</bdi></span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Expand footer */}
          {remaining > 0 && (
            <div className="exdetail-history-footer">
              <button
                type="button"
                className="exdetail-history-more-btn"
                onClick={() => setExpanded(e => !e)}
              >
                <span>
                  {expanded
                    ? (isFa ? 'بستن لیست' : 'Show less')
                    : (isFa
                      ? `نمایش ${toPersianDigits(remaining)} جلسه دیگر`
                      : `Show ${remaining} more`)}
                </span>
                <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={13} />
              </button>
            </div>
          )}
        </div>
      )}
        </div>
      </details>
    </section>
  )
}
