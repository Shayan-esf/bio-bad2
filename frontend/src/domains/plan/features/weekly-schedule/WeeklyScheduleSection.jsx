import { useState } from 'react'
import { DAYN, DAYS, weekOrder, weekStartOf, SATURDAY, exCount, trRoutineName } from '../../../../lib/i18n/format.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { dayAssignSheet, menuSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { Button } from '../../../../components/ui/controls.jsx'
import SwipeRow from '../../../../components/ui/SwipeRow.jsx'
import { glyphOf } from '../../../../lib/app/glyphs.js'
import { workoutControls } from '../../../../lib/workout/workout-controls.js'
import { useListReorder, moved } from '../../../../lib/hooks/use-list-reorder.js'
import { queueOf, queueView } from '../../../../lib/sync/queue.js'
import { deriveSessionName } from '../../../../lib/workout/session-merge.js'
import {
  queueRecovery, rotationIds, saveRotation, startNewPass, startPass,
  chooseRotation, chooseFixedWeek,
} from '../../../../lib/workout/rotation.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'

export default function WeeklyScheduleSection({ S, update, nav, mode }) {
  const [editLoop, setEditLoop] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const order = weekOrder(ws)

  const swipe = workoutControls(S).swipeSets
  const routinesById = Object.fromEntries(S.routines.map(r => [r.id, r]))
  const qv = queueView(S)
  const liveQ = queueOf(S)
  const recovery = queueRecovery(S)
  const external = !!qv && (!liveQ || qv.rotationId !== liveQ.rotationId)
  const seq = external ? qv.items.map(it => it.routineId) : rotationIds(S)
  const editing = editLoop && !external

  const dayRoutines = d => [].concat(S.week[d] || []).map(id => routinesById[id]).filter(Boolean)
  const dayName = (d, rs) => rs.length ? rs.map(r => trRoutineName(r.name)).join(' + ') : t('Rest day')

  const dayRow = (d, rs) => (
    <div key={d} className="item tappable plan-day-card" {...tappable(() => dayAssignSheet(d))}>
      <span className="card-icon-squircle mini blue">
        <Icon name="calendar" />
      </span>
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="plan-day-name">{t(DAYS[d])}</div>
        <div className="plan-day-meta">{dayName(d, rs)}</div>
      </div>
      <Icon name="chevronRight" className="chev" />
    </div>
  )

  return (
    <>
      <div className="row between plan-sec-h" style={{ alignItems: 'center', marginBottom: 10 }}>
        <div className="plan-mode-badge">
          <Icon name={mode === 'rotation' ? 'repeat' : 'calendar'} />
          <span>{mode === 'rotation' ? 'برنامه بر اساس چرخه' : 'برنامه هفتگی ثابت'}</span>
        </div>
        <Button
          size="sm"
          variant="tinted"
          onClick={() => {
            menuSheet({
              title: t('Schedule mode'),
              items: [
                { label: t('Fixed weekdays'), onClick: () => update(chooseFixedWeek) },
                { label: t('Continuous rotation'), onClick: () => update(chooseRotation) },
              ]
            })
          }}
        >
          {t('Change mode')}
        </Button>
      </div>

      <div className="list plan-week-list">
        {order.map(d => dayRow(d, dayRoutines(d)))}
      </div>

      {S.routines.length > 0 && (
        <div
          className="card tappable plan-link plan-link-card"
          style={{ marginTop: 20, cursor: 'pointer' }}
          {...tappable(() => nav('/stats?focus=weekly-volume'))}
        >
          <div className="row between" style={{ alignItems: 'center' }}>
            <div className="row" style={{ gap: 12, alignItems: 'center' }}>
              <span className="card-icon-squircle blue"><Icon name="chart" /></span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--label)' }}>{t('Weekly muscle volume')}</div>
                <div className="small muted" style={{ marginTop: 2 }}>{t('Now in Stats, next to Muscle balance')}</div>
              </div>
            </div>
            <button
              className="card-circle-open-btn"
              aria-label={t('Weekly muscle volume')}
              type="button"
            >
              <span className="sr-only">{t('Weekly muscle volume')}</span>
              <Icon name="chevronRight" className="chev" style={{ fontSize: 18 }} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
