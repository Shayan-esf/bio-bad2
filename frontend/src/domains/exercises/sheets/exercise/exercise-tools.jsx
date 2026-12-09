import { useState } from 'react'

import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Stepper } from '@shared/ui/controls.jsx'
import { estimate1RM, best1RM, REP_CAP, formulaOf, FORMULA_NAMES } from '@domains/workout/lib/progression/onerm.js'
import { loadKindFor } from '@domains/workout/lib/plates.js'
import { dbLoadFor, withDbLoad } from '@domains/exercises/lib/dumbbells.js'

import { BarWeightEditor, DbLoadPicker } from './bar-loads.jsx'

const update = (...a) => useStore.getState().update(...a)

const roundHalf = n => Math.round(n * 2) / 2

export function OneRM({ ex, embedded = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)
  const best = best1RM(st, ex.id)
  const [w, setW] = useState(best ? best.w : (st.exWeights[ex.id] || {}).w || 20)
  const [r, setR] = useState(best ? best.r : 5)
  const formula = formulaOf(st)
  const est = estimate1RM(w, r, formula)

  const applyBest = () => {
    if (!best) return
    setW(best.w)
    setR(best.r)
  }

  const zones = est !== null && est > 0 ? [
    { pct: 90, load: roundHalf(est * 0.9), label: isFa ? 'قدرت (۳–۴)' : 'Strength (3–4)' },
    { pct: 80, load: roundHalf(est * 0.8), label: isFa ? 'عضله‌سازی (۶–۸)' : 'Hypertrophy (6–8)' },
    { pct: 70, load: roundHalf(est * 0.7), label: isFa ? 'حجم (۱۰–۱۲)' : 'Volume (10–12)' },
  ] : []

  return (
    <div className={embedded ? 'exdetail-onerm' : ''}>
      {!embedded && <h4 className="sec">{t('Estimated 1RM')}</h4>}

      {best && (
        <button
          type="button"
          className="exdetail-onerm-log"
          onClick={applyBest}
          title={isFa ? 'اعمال بهترین ست ثبت‌شده' : 'Fill from your best logged set'}
        >
          <span className="exdetail-onerm-log-icon">
            <Icon name="trophy" size={13} />
          </span>
          <span className="exdetail-onerm-log-text">
            <span>{t('From your log:')}</span>{' '}
            <b className="accent">{fmtNum(best.est)} {st.unit}</b>
            <span className="dim">
              {' '}· {t('{0} × {1} on {2}', fmtNum(best.w) + ' ' + st.unit, best.r, fmtDate(best.d, true))}
            </span>
          </span>
        </button>
      )}

      <div className="row cfgrow" style={{ marginBottom: 10 }}>
        <Stepper label={t('Weight ({0})', st.unit)} value={w} step={2.5} onChange={setW} />
        <Stepper label={t('Reps')} value={r} step={1} decimal={false} onChange={setR} />
      </div>

      <div className="exdetail-onerm-result">
        <div className="exdetail-onerm-result-meta">
          <span className="exdetail-onerm-result-label">{t('Estimate')}</span>
          <span className="exdetail-onerm-result-formula">
            {formula === 'weighted' ? (isFa ? 'میانگین ۷ فرمول' : '7-formula blend') : FORMULA_NAMES[formula]}
          </span>
        </div>
        <b className="exdetail-onerm-result-val">
          <bdi>{est === null ? '–' : fmtNum(est) + ' ' + st.unit}</bdi>
        </b>
      </div>

      {zones.length > 0 && (
        <div className="exdetail-onerm-zones" aria-label={isFa ? 'درصدهای تمرینی' : 'Training percentages'}>
          {zones.map(z => (
            <div key={z.pct} className="exdetail-onerm-zone">
              <span className="exdetail-onerm-zone-pct">
                {isFa ? `${toPersianDigits(z.pct)}٪` : `${z.pct}%`}
              </span>
              <b className="exdetail-onerm-zone-load">
                <bdi>{fmtNum(z.load)} {st.unit}</bdi>
              </b>
              <span className="exdetail-onerm-zone-sub">{z.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="small dim exdetail-onerm-hint">
        {est === null
          ? t('Enter a weight and 1–{0} reps. Beyond that it’s basically guesswork.', REP_CAP)
          : formula === 'weighted'
            ? t('A blend of seven formulas: calculated from one set, not a tested max.')
            : t('{0} formula: calculated from one set, not a tested max.', FORMULA_NAMES[formula])}
      </div>
    </div>
  )
}

export function ExerciseToolsSection({ ex, showPlateLoading, showDumbbellLoad, showOneRM }) {
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)

  if (!showPlateLoading && !showDumbbellLoad && !showOneRM) return null

  const plateKind = showPlateLoading ? loadKindFor(st, { id: ex.id }) : null
  const plateLabel = plateKind === 'pairs'
    ? t('Per side')
    : plateKind === 'single'
      ? t('Single stack')
      : t('Off')

  const dbLoad = showDumbbellLoad ? dbLoadFor(st, ex.id) : null
  const dbLabel = dbLoad === 'each'
    ? t('Each')
    : dbLoad === 'total'
      ? t('Both')
      : t('As entered')

  const best = showOneRM ? best1RM(st, ex.id) : null

  const summaryParts = []
  if (showOneRM) {
    summaryParts.push(
      best?.est
        ? `1RM: ${fmtNum(best.est)} ${st.unit}`
        : t('Estimated 1RM')
    )
  }
  if (showPlateLoading) {
    summaryParts.push(`${t('Plate loading')}: ${plateLabel}`)
  }
  if (showDumbbellLoad) {
    summaryParts.push(`${t('Weight means')}: ${dbLabel}`)
  }

  return (
    <details className="exdetail-tools exdetail-card-btn">
      <summary className="exdetail-tools-summary exdetail-tools-minimal">
        <span className="exdetail-card-ico" aria-hidden="true">
          <Icon name="slider" size={18} />
        </span>
        <span className="exdetail-tools-minimal-text">
          <span className="exdetail-card-title">
            {isFa ? 'ابزارهای تمرین' : 'Training tools'}
          </span>
          <span className="exdetail-tools-minimal-sub">
            <bdi>{summaryParts.join(' · ')}</bdi>
          </span>
        </span>
        <span className="exdetail-tools-circle-chev" aria-hidden="true">
          <Icon name="chevronDown" size={16} />
        </span>
      </summary>

      <div className="exdetail-tools-content">
        {showPlateLoading && (
          <div className="exdetail-tool-card">
            <div className="exdetail-tool-card-head">
              <span className="exdetail-tool-card-ico">
                <Icon name="plate" size={15} />
              </span>
              <h4 className="exdetail-tool-card-title">{t('Plate loading')}</h4>
              <span className={'exdetail-tool-badge' + (plateKind !== 'none' ? ' on' : '')}>
                {plateLabel}
              </span>
            </div>
            <BarWeightEditor
              ex={ex}
              extra={t('You still log the total weight. This only feeds the plate line under each set.')}
            />
          </div>
        )}

        {/* The exercise's own default meaning of its weight (S.dbLoad), stamped like the loading
            above. A routine can still pick its own on the exercise's settings. */}
        {showDumbbellLoad && (
          <div className="exdetail-tool-card">
            <div className="exdetail-tool-card-head">
              <span className="exdetail-tool-card-ico">
                <Icon name="dumbbell" size={15} />
              </span>
              <h4 className="exdetail-tool-card-title">{t('Weight means')}</h4>
              <span className={'exdetail-tool-badge' + (dbLoad !== 'as' ? ' on' : '')}>
                {dbLabel}
              </span>
            </div>
            <DbLoadPicker
              ex={ex}
              value={dbLoad}
              onChange={v => update(s => { s.dbLoad = withDbLoad(s.dbLoad, ex.id, v) })}
            />
          </div>
        )}

        {/* No one-rep max on an assistance machine: the load is the help you were given, so the
            calculator would answer "your 1RM is 23 kg" about a number that gets smaller as you get
            stronger (issue #232). Cardio has none for the same kind of reason. */}
        {showOneRM && (
          <div className="exdetail-tool-card">
            <div className="exdetail-tool-card-head">
              <span className="exdetail-tool-card-ico">
                <Icon name="calculator" size={15} />
              </span>
              <h4 className="exdetail-tool-card-title">{t('Estimated 1RM')}</h4>
              {best?.est > 0 && (
                <span className="exdetail-tool-badge on">
                  <bdi>{fmtNum(best.est)} {st.unit}</bdi>
                </span>
              )}
            </div>
            <OneRM ex={ex} embedded />
          </div>
        )}
      </div>
    </details>
  )
}
