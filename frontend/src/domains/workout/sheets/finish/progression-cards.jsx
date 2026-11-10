import { useState } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setLabel } from '@domains/workout/lib/history/history.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { finishCompare, finishCardio } from '@domains/workout/lib/finish-compare.js'

export function setsLine(sets, unit) {
  const ws = new Set(sets.map(s => s.w))
  const reps = s => s.r + (s.f ? ' ' + t('F') : '')
  if (ws.size === 1) {
    const w0 = sets[0].w
    return (w0 > 0 ? fmtNum(w0) + ' ' + unit + ' × ' : '') + sets.map(reps).join(', ')
  }
  return sets.map(s => (s.w > 0 ? fmtNum(s.w) + '×' : '') + reps(s)).join(' · ')
}

export const TREND = { 1: ['arrowUp', 'var(--green)'], 0: ['minus', 'var(--text-2)'], [-1]: ['arrowDown', 'var(--orange)'] }

const COMPARE_ROWS = 3

export function LastAndNext({ st, w }) {
  const [open, setOpen] = useState(false)
  const rows = finishCompare(st, w)
  if (!rows.length) return null
  const isFa = baseLang(getLang()) === 'fa'
  const nextWord = { up: t('step up'), hold: t('same again'), down: t('lighter'), deload: t('deload') }
  // Same reasoning as the exercises list: a full routine repeats every name twice on this
  // sheet, so the comparison opens on the three that changed the plan.
  const shown = open ? rows : rows.slice(0, COMPARE_ROWS)
  return (
    <div className="finish-card finish-progression-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini blue">
          <Icon name="chartLine" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{t('Last time and next time')}</div>
          <div className="finish-card-sub">
            {isFa ? 'مقایسه عملکرد و پیشنهاد وزنه جلسه بعد' : 'Session comparison & next targets'}
          </div>
        </div>
      </div>
      <div className="finish-compare-list">
        {shown.map(row => {
          const ex = EXIDX[row.id]
          const tr = row.trend == null ? null : TREND[row.trend]
          return (
            <div key={row.id} className="finish-compare-item">
              <div className="finish-compare-row-top">
                <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 14 }}>
                  {ex ? exerciseNameFor(ex) : row.id}
                </span>
                {tr ? (
                  <span
                    className={`finish-trend-badge ${row.trend > 0 ? 'up' : row.trend < 0 ? 'down' : 'hold'}`}
                    style={{ color: tr[1] }}
                    aria-label={row.trend > 0 ? t('Up on last time') : row.trend < 0 ? t('Down on last time') : t('Same as last time')}
                  >
                    <Icon name={tr[0]} />
                  </span>
                ) : (
                  <span className="tag nocap" style={{ fontSize: 10.5 }}>{t('First time')}</span>
                )}
              </div>
              <div className="finish-compare-lines">
                <div className="finish-compare-line today">
                  <span className="finish-line-tag">{t('Today')}</span>
                  <span className="finish-line-val">{isFa ? toPersianDigits(setsLine(row.today, st.unit)) : setsLine(row.today, st.unit)}</span>
                </div>
                {row.last && (
                  <div className="finish-compare-line last">
                    <span className="finish-line-tag dim">{t('Last time')}</span>
                    <span className="finish-line-val dim">{isFa ? toPersianDigits(setsLine(row.last, st.unit)) : setsLine(row.last, st.unit)}</span>
                  </div>
                )}
                {row.next && (
                  <div className="finish-compare-line next">
                    <span className="finish-line-tag accent">{t('Next time')}</span>
                    <span className="finish-line-val accent">
                      {row.next.w != null ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`) : ''}
                      {row.next.w != null && row.next.r != null ? ' × ' : ''}
                      {row.next.r != null ? (isFa ? toPersianDigits(row.next.r) : row.next.r) : ''}
                      {' · '}
                      {nextWord[row.next.kind]}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {rows.length > COMPARE_ROWS && (
        <button
          type="button"
          className="finish-more-btn"
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
        >
          <Icon name={open ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 12 }} />
          <span>
            {open
              ? (isFa ? 'نمایش کمتر' : 'Show less')
              : (isFa ? `${toPersianDigits(rows.length - COMPARE_ROWS)} حرکت دیگر` : `${rows.length - COMPARE_ROWS} more exercises`)}
          </span>
        </button>
      )}
    </div>
  )
}

export function CardioDone({ st, w }) {
  const rows = finishCardio(w)
  if (!rows.length) return null
  return (
    <div className="finish-card finish-cardio-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini orange">
          <Icon name="activity" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{t('Cardio')}</div>
        </div>
      </div>
      <div className="finish-compare-list">
        {rows.map((row, i) => {
          const ex = EXIDX[row.id]
          return (
            <div key={i} className="finish-compare-item">
              <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 14 }}>
                {ex ? exerciseNameFor(ex) : row.id}
              </span>
              <div className="finish-cardio-detail">
                {row.sets.map(x => setLabel(row.id, x, row.target, speedUnitOf(st))).join('  ·  ')}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
