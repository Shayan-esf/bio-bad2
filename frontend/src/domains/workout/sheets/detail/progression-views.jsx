import { useMemo, useState } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { Thumb } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { setsLine } from '@app/sheets.jsx'

export function WorkoutProgressionView({ w, st, isFa }) {
  const rows = useMemo(() => finishCompare(st, w), [st, w])

  const overloadStats = useMemo(() => {
    let weightUp = 0
    let repsUp = 0
    let prs = 0
    let maintained = 0
    let lighter = 0
    let firstTime = 0

    const items = rows.map(row => {
      const todayTopW = row.today.reduce((m, s) => Math.max(m, s.w || 0), 0)
      const todayTotalReps = row.today.reduce((sum, s) => sum + (s.r || 0), 0)
      const todayVol = row.today.reduce((sum, s) => sum + ((s.w || 0) * (s.r || 0)), 0)
      const isPr = (w.prs || []).includes(row.id)

      if (!row.last || !row.last.length) {
        firstTime++
        return {
          row,
          type: 'first',
          badge: isFa ? 'اولین اجرا' : t('First time'),
          tone: 'indigo',
          icon: 'sparkles',
          diffW: 0,
          diffR: 0,
          diffV: 0,
          todayTopW,
          todayTotalReps,
          todayVol,
          lastTopW: 0,
          lastTotalReps: 0,
          lastVol: 0,
          isPr,
        }
      }

      const lastTopW = row.last.reduce((m, s) => Math.max(m, s.w || 0), 0)
      const lastTotalReps = row.last.reduce((sum, s) => sum + (s.r || 0), 0)
      const lastVol = row.last.reduce((sum, s) => sum + ((s.w || 0) * (s.r || 0)), 0)

      const diffW = todayTopW - lastTopW
      const diffR = todayTotalReps - lastTotalReps
      const diffV = todayVol - lastVol

      let type = 'same'
      let badge = isFa ? 'تثبیت عملکرد' : t('Maintained')
      let tone = 'neutral'
      let icon = 'minus'

      if (isPr) {
        prs++
        type = 'pr'
        badge = isFa ? 'رکورد جدید' : t('New PR')
        tone = 'gold'
        icon = 'trophy'
      } else if (diffW > 0.01) {
        weightUp++
        type = 'weight-up'
        badge = isFa ? `+${toPersianDigits(fmtNum(diffW))} ${st.unit} وزنه بیشتر` : `+${fmtNum(diffW)} ${st.unit}`
        tone = 'green'
        icon = 'arrowUp'
      } else if (diffR > 0) {
        repsUp++
        type = 'reps-up'
        badge = isFa ? `+${toPersianDigits(diffR)} تکرار بیشتر` : `+${diffR} reps`
        tone = 'blue'
        icon = 'arrowUp'
      } else if (diffV > 0.01) {
        repsUp++
        type = 'vol-up'
        badge = isFa ? 'افزایش حجم' : t('Volume increase')
        tone = 'blue'
        icon = 'arrowUp'
      } else if (diffW < -0.01 || diffR < 0) {
        lighter++
        type = 'down'
        badge = isFa ? 'سبک‌تر / ریکاوری' : t('Lighter')
        tone = 'orange'
        icon = 'arrowDown'
      } else {
        maintained++
      }

      return {
        row,
        type,
        badge,
        tone,
        icon,
        diffW,
        diffR,
        diffV,
        todayTopW,
        todayTotalReps,
        todayVol,
        lastTopW,
        lastTotalReps,
        lastVol,
        isPr,
      }
    })

    return { items, weightUp, repsUp, prs, maintained, lighter, firstTime }
  }, [rows, w, st.unit, isFa])

  if (!rows.length) {
    return (
      <div className="card text-center" style={{ padding: '28px 16px', textAlign: 'center' }}>
        <Icon name="chartLine" style={{ fontSize: 32, color: 'var(--label-3)', marginBottom: 8 }} />
        <div style={{ fontWeight: 700, fontSize: 14 }}>{isFa ? 'اطلاعات پیشرفت حرکات با وزنه ثبت نشده است' : 'No strength exercises logged for comparison'}</div>
        <div className="dim small" style={{ marginTop: 4 }}>{isFa ? 'برای مقایسه اضافه بار نیاز به حرکات قدرتی با ست‌های ثبت‌شده است.' : 'Progressive overload tracking requires strength exercises with logged work sets.'}</div>
      </div>
    )
  }

  return (
    <div className="wd-progression-cards-list">
      {/* Overload Summary Banner */}
      <div className="wd-overload-summary-bar">
        <div className="row between" style={{ alignItems: 'center' }}>
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="card-icon-squircle mini blue">
              <Icon name="chartLine" />
            </span>
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              {isFa ? 'تحلیل اضافه بار پیشرونده' : 'Progressive Overload Analysis'}
            </span>
          </div>
          <span className="dim small">
            {isFa ? `${toPersianDigits(rows.length)} حرکت تحلیل‌شده` : `${rows.length} movements analyzed`}
          </span>
        </div>

        <div className="wd-overload-chips-row">
          {overloadStats.weightUp > 0 && (
            <span className="wd-overload-chip green">
              <Icon name="arrowUp" />
              <span>{isFa ? `${toPersianDigits(overloadStats.weightUp)} حرکت وزنه سنگین‌تر` : `${overloadStats.weightUp} heavier`}</span>
            </span>
          )}
          {overloadStats.repsUp > 0 && (
            <span className="wd-overload-chip blue">
              <Icon name="bolt" />
              <span>{isFa ? `${toPersianDigits(overloadStats.repsUp)} حرکت تکرار بیشتر` : `${overloadStats.repsUp} more reps`}</span>
            </span>
          )}
          {overloadStats.prs > 0 && (
            <span className="wd-overload-chip gold">
              <Icon name="trophy" />
              <span>{isFa ? `${toPersianDigits(overloadStats.prs)} رکورد جدید` : `${overloadStats.prs} PRs`}</span>
            </span>
          )}
          {overloadStats.maintained > 0 && (
            <span className="wd-overload-chip neutral">
              <Icon name="minus" />
              <span>{isFa ? `${toPersianDigits(overloadStats.maintained)} تثبیت عملکرد` : `${overloadStats.maintained} maintained`}</span>
            </span>
          )}
          {overloadStats.firstTime > 0 && (
            <span className="wd-overload-chip neutral">
              <Icon name="sparkles" />
              <span>{isFa ? `${toPersianDigits(overloadStats.firstTime)} اولین اجرا` : `${overloadStats.firstTime} first time`}</span>
            </span>
          )}
        </div>
      </div>

      {/* Comparison Cards List */}
      {overloadStats.items.map(({ row, badge, tone, icon, diffW, diffR, todayTopW, lastTopW, todayTotalReps, lastTotalReps }) => {
        const ex = EXIDX[row.id]
        return (
          <div key={row.id} className="wd-progression-card">
            <div className="wd-progression-card-header">
              <div className="row" style={{ gap: 10, alignItems: 'center', minWidth: 0 }}>
                {ex && <Thumb ex={ex} />}
                <div style={{ minWidth: 0 }}>
                  <div className={`tt ${exerciseNameClass(ex)}`} style={{ fontWeight: 700, fontSize: 14 }}>
                    {ex ? exerciseNameFor(ex) : row.id}
                  </div>
                  <div className="dim small" style={{ fontSize: 11.5 }}>
                    {isFa ? (row.last ? 'مقایسه با جلسه پیشین' : 'بدون سابقه قبلی در تاریخچه') : (row.last ? 'Compared to last session' : 'First logged session')}
                  </div>
                </div>
              </div>
              <span className={`wd-delta-badge ${tone}`}>
                <Icon name={icon} style={{ fontSize: 11 }} />
                <span>{badge}</span>
              </span>
            </div>

            {/* Set Lines Comparison Table */}
            <div className="wd-compare-table">
              <div className="wd-compare-row">
                <span className="wd-compare-row-tag">{t('Today')}</span>
                <span className="wd-compare-row-val">
                  {isFa ? toPersianDigits(setsLine(row.today, st.unit)) : setsLine(row.today, st.unit)}
                </span>
              </div>
              {row.last && (
                <div className="wd-compare-row">
                  <span className="wd-compare-row-tag dim">{t('Last time')}</span>
                  <span className="wd-compare-row-val dim">
                    {isFa ? toPersianDigits(setsLine(row.last, st.unit)) : setsLine(row.last, st.unit)}
                  </span>
                </div>
              )}
              {row.next && (
                <div className="wd-compare-row">
                  <span className="wd-compare-row-tag accent">{t('Next time')}</span>
                  <span className="wd-compare-row-val accent">
                    {row.next.w != null ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`) : ''}
                    {row.next.w != null && row.next.r != null ? ' × ' : ''}
                    {row.next.r != null ? (isFa ? toPersianDigits(row.next.r) : row.next.r) : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Micro delta stat boxes */}
            {row.last && (
              <div className="wd-compare-stats-grid">
                <div className="wd-compare-stat-box">
                  <span className="wd-compare-stat-lbl">{isFa ? 'بیشترین وزنه' : 'Top Weight'}</span>
                  <span className="wd-compare-stat-val">
                    {isFa ? `${toPersianDigits(fmtNum(todayTopW))} ${st.unit}` : `${fmtNum(todayTopW)} ${st.unit}`}
                    {Math.abs(diffW) > 0.01 && (
                      <span style={{ fontSize: 11, marginInlineStart: 4, color: diffW > 0 ? 'var(--green)' : 'var(--orange)' }}>
                        {diffW > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(diffW)) : fmtNum(diffW)}
                      </span>
                    )}
                  </span>
                </div>

                <div className="wd-compare-stat-box">
                  <span className="wd-compare-stat-lbl">{isFa ? 'مجموع تکرارها' : 'Total Reps'}</span>
                  <span className="wd-compare-stat-val">
                    {isFa ? `${toPersianDigits(todayTotalReps)}` : todayTotalReps}
                    {diffR !== 0 && (
                      <span style={{ fontSize: 11, marginInlineStart: 4, color: diffR > 0 ? 'var(--brand-blue)' : 'var(--orange)' }}>
                        {diffR > 0 ? '+' : ''}{isFa ? toPersianDigits(diffR) : diffR}
                      </span>
                    )}
                  </span>
                </div>

                <div className="wd-compare-stat-box">
                  <span className="wd-compare-stat-lbl">{isFa ? 'هدف بعدی' : 'Next Target'}</span>
                  <span className="wd-compare-stat-val" style={{ color: 'var(--brand-blue)' }}>
                    {row.next ? (
                      row.next.w != null
                        ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`)
                        : (isFa ? `${toPersianDigits(row.next.r)} تکرار` : `${row.next.r} reps`)
                    ) : '—'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function WorkoutMusclesView({ w, st, isFa }) {
  const [selectedMuscle, setSelectedMuscle] = useState(null)
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])

  const muscleList = useMemo(() => {
    const totalLoad = Object.values(loadMap || {}).reduce((sum, v) => sum + (v || 0), 0)
    return Object.entries(loadMap || {})
      .filter(([, sets]) => sets > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([slug, sets]) => {
        const pct = totalLoad > 0 ? Math.round((sets / totalLoad) * 100) : 0
        return {
          slug,
          name: t(MUSCLE_NAME[slug] || slug),
          sets,
          pct,
          isHigh: pct >= 25,
        }
      })
  }, [loadMap])

  const exercisesForSelectedMuscle = useMemo(() => {
    if (!selectedMuscle) return []
    return (w.entries || []).filter(entry => {
      const ex = EXIDX[entry.id]
      if (!ex) return false
      if (ex.muscle === selectedMuscle) return true
      if (Array.isArray(ex.secondaryMuscles) && ex.secondaryMuscles.includes(selectedMuscle)) return true
      return false
    })
  }, [w, selectedMuscle])

  return (
    <div className="wd-muscles-view-container">
      {/* BodyMap Card */}
      <div className="wd-bodymap-card">
        <div className="row between" style={{ width: '100%', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{isFa ? 'نقشه توزیع فشار عضلانی' : 'Trained Muscle Heatmap'}</div>
            <div className="dim small" style={{ fontSize: 12, marginTop: 2 }}>
              {isFa ? 'تفکیک عضلات درگیر بر اساس تعداد ست‌های مؤثر' : 'Stimulation based on completed work sets'}
            </div>
          </div>
          {selectedMuscle && (
            <button
              className="tag nocap"
              style={{ cursor: 'pointer', padding: '3px 8px' }}
              onClick={() => setSelectedMuscle(null)}
            >
              {isFa ? 'نمایش همه' : 'Clear filter'}
            </button>
          )}
        </div>

        <div className="wd-bodymap-box">
          <BodyMap load={loadMap} body={st.body} onMuscle={m => setSelectedMuscle(prev => prev === m ? null : m)} selected={selectedMuscle} />
        </div>
      </div>

      {/* Muscle Distribution Bars Card */}
      <div className="wd-muscle-bars-card">
        <div style={{ fontWeight: 700, fontSize: 14 }}>
          {isFa ? 'سهم درگیری عضلات' : 'Muscle Workload Share'}
        </div>

        {muscleList.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {muscleList.map(item => {
              const isSelected = selectedMuscle === item.slug
              return (
                <div
                  key={item.slug}
                  className={`wd-muscle-bar-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedMuscle(prev => prev === item.slug ? null : item.slug)}
                >
                  <div className="wd-muscle-bar-header">
                    <span style={{ fontWeight: isSelected ? 800 : 600 }}>{item.name}</span>
                    <span className="dim small" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {isFa ? `${toPersianDigits(item.sets)} ست · ${toPersianDigits(item.pct)}٪` : `${item.sets} sets · ${item.pct}%`}
                    </span>
                  </div>
                  <div className="wd-muscle-bar-track">
                    <div
                      className={`wd-muscle-bar-fill ${item.isHigh ? 'high' : ''}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="dim small text-center" style={{ textAlign: 'center', padding: '12px 0' }}>
            {isFa ? 'هیچ عضله‌ای در این جلسه به عنوان هدف مستقیم ثبت نشده است.' : 'No direct muscle stimulus logged for this workout.'}
          </div>
        )}
      </div>

      {/* Filtered exercises list if a muscle is selected */}
      {selectedMuscle && (
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
            {isFa ? `حرکات تمرین‌دهنده ${t(MUSCLE_NAME[selectedMuscle] || selectedMuscle)}:` : `Exercises targeting ${t(MUSCLE_NAME[selectedMuscle] || selectedMuscle)}:`}
          </div>
          {exercisesForSelectedMuscle.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {exercisesForSelectedMuscle.map(e => {
                const ex = EXIDX[e.id]
                return (
                  <div key={e.id} className="row" style={{ gap: 8, alignItems: 'center' }}>
                    <Icon name="check" style={{ fontSize: 12, color: 'var(--green)' }} />
                    <span className={'tt ' + exerciseNameClass(ex)} style={{ fontSize: 13, fontWeight: 600 }}>
                      {ex ? exerciseNameFor(ex) : e.id}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="dim small">
              {isFa ? 'حرکت مستقیمی برای این عضله یافت نشد (درگیری ثانویه بوده است).' : 'Targeted as secondary muscle.'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

