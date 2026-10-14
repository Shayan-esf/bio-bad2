import { useState } from 'react'
import { bwSheet, goalSheet, weighInsSheet } from '../../../../sheets.jsx'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import LineChart from '../../../../components/charts/LineChart.jsx'
import { Button, Segmented } from '../../../../components/ui/controls.jsx'

export default function WeightTrendCard({ S }) {
  const [range, setRange] = useState(90)
  const isFa = baseLang(getLang()) === 'fa'
  const now = Date.now()

  const bwPts = S.bodyweight.filter(b => range === 0 || (b.t || new Date(b.d).getTime()) > now - range * 86400000)
    .map(b => ({ t: b.t || new Date(b.d).getTime(), y: b.w, d: b.d }))

  return (
    <div className="card card-energy">
      <div className="row between bw-head" style={{ marginBottom: 12, alignItems: 'center' }}>
        <div className="row" style={{ gap: 14, alignItems: 'center' }}>
          <span className="card-icon-squircle peach">
            <Icon name="scale" />
          </span>
          <div>
            <h2 style={{ margin: 0 }}>{isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}</h2>
            <div className="muted small" style={{ marginTop: 2 }}>{S.targetW ? (isFa ? `هدف: ${toPersianDigits(fmtNum(S.targetW))} ${S.unit}` : `${t('Goal')}: ${fmtNum(S.targetW)} ${S.unit}`) : (isFa ? 'ثبت و پایش پیوسته وزن' : '')}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Button size="sm" icon="target" style={S.targetW ? { color: 'var(--yellow)' } : undefined} onClick={goalSheet}>{S.targetW ? fmtNum(S.targetW) : t('Goal')}</Button>
          <Button size="sm" icon="plus" onClick={() => bwSheet()}>{t('Log')}</Button>
        </div>
      </div>
      <Segmented className="seg-range" value={range} onChange={setRange}
        options={[{ value: 30, label: '1M' }, { value: 90, label: '3M' }, { value: 365, label: '1Y' }, { value: 0, label: t('All') }]} />
      <div className="chart"><LineChart points={bwPts} h={160} unit={S.unit} goal={S.targetW} /></div>
      {S.bodyweight.length > 0 && <div className="row" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
        <Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={weighInsSheet}>{t('All weigh-ins')}</Button>
      </div>}
    </div>
  )
}
