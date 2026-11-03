import { useMemo, useState } from 'react'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { DAYS, weekOrder, weekStartOf } from '@shared/lib/i18n/format.js'
import { exLine } from '@domains/workout/lib/history/history.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import {
  appendChat, applyCreatedPlan, recordDismissal, exName
} from '@domains/coaching/lib/coach/coach.js'
import { resolvePending } from '@domains/coaching/lib/coach/coach-api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Switch } from '@shared/ui/controls.jsx'

export function PlanCard({ p, S, update, toast, nav, refresh }) {
  const b = p.bundle
  const [tab, setTab] = useState(0)
  const [schedule, setSchedule] = useState(true)
  const r = b.routines[Math.min(tab, b.routines.length - 1)]
  const weekDays = useMemo(() => new Set(Object.keys(b.week || {}).map(Number)), [b])

  const accept = () => {
    try {
      let n = 0
      update(s => {
        const res = applyCreatedPlan(s, p, { schedule })
        n = res?.routines?.length || b.routines.length
        appendChat(s, { role: 'coach', kind: 'applied', ref: res.logId, text: schedule
          ? t('Imported! {0} routines are in your plan and your week is set. See you at the next session.', n)
          : t('Imported! {0} routines are in your plan. Your week is unchanged; schedule them whenever you like.', n) })
      })
      resolvePending({ accepted: ['plan'] }).catch(() => {})
      toast(t('Your plan is live'))
      refresh()
    } catch (e) { toast(e.message || t('That proposal can’t be read.')) }
  }
  const discard = () => confirmSheet({
    title: t('Discard this plan?'), message: t('Nothing is saved, and you can ask again anytime.'),
    confirmText: t('Discard'), danger: true,
    onConfirm: () => {
      update(s => { const ref = recordDismissal(s, p); appendChat(s, { role: 'coach', kind: 'dismissed', ref, text: t('Discarded. Tell me what was off and I will build a different one.') }) })
      resolvePending({ dismissed: true }).catch(() => {})
      refresh()
    }
  })

  return <div className="msg coach" style={{ maxWidth: '100%', width: '100%' }}>
    <div className="pcard">
      <div className="pcard-hd">
        <div className="pcard-eyebrow">{p.iteration > 1 ? t('Revision {0}', p.iteration) : t('Your plan')}</div>
        <h2 className="pcard-h">{b.name || t('Coach plan')}</h2>
        {!!b.summary && <p className="pcard-sum">{b.summary}</p>}
        {!!b.basedOn && <p className="pcard-sum" style={{ fontSize: 13 }}>{b.basedOn}</p>}
      </div>

      <WeekStrip days={weekDays} ws={weekStartOf(S)} />

      {b.routines.length > 1 && <div className="pcard-tabs">
        {b.routines.map((x, i) => <button key={x.id || i} className={'pcard-tab' + (i === tab ? ' on' : '')} onClick={() => setTab(i)}><Icon name={glyphOf(x.emoji)} />{x.name}</button>)}
      </div>}

      {r && <RoutineBlock r={r} unit={S.unit} speedUnit={speedUnitOf(S)} />}

      <div className="pcard-row">
        <span className="lrow-m"><span className="lrow-t">{t('Use this weekly schedule')}</span><span className="lrow-s">{t('Replaces your current week. Days this plan leaves empty become rest days.')}</span></span>
        <Switch checked={schedule} onChange={setSchedule} />
      </div>
      <div className="pcard-note">{t('The Coach is not a doctor or a physiotherapist. If something hurts, ask a professional.')}</div>
      <div className="pcard-ft">
        <Button variant="primary" icon="download" onClick={accept}>{t('Import this plan')}</Button>
        <Button onClick={discard}>{t('Discard')}</Button>
      </div>
    </div>
    <div className="msg-t">{t('Not quite right? Say what to change below and I will revise the whole plan.')}</div>
  </div>
}

// In the order the week is set to start on (Settings), like the Plan's own week.
export const WeekStrip = ({ days, ws }) => <div className="pcard-week">
  {weekOrder(ws).map(d => <div key={d} className={'pcard-wd' + (days.has(d) ? ' on' : '')}>{t(DAYS[d])}</div>)}
</div>

export const RoutineBlock = ({ r, unit, speedUnit }) => <div className="pcard-rt">
  <div className="pcard-rt-h"><b><Icon name={glyphOf(r.emoji)} />{r.name}</b><span>{tn('{0} exercise', '{0} exercises', r.ex.length)}</span></div>
  {!!r.why && <div className="pcard-why">{r.why}</div>}
  {r.ex.map((e, i) => <div key={i} className="pcard-ex">
    <div className="pcard-ex-r"><span className="pcard-ex-n">{exName(e.id)}</span><span className="pcard-ex-l">{exLine(e, unit, speedUnit)}</span></div>
    {!!e.why && <div className="pcard-ex-w">{e.why}</div>}
  </div>)}
</div>