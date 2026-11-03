import { useMemo, useState } from 'react'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import {
  appendChat, markStale, applicable, applyChangeSet, recordDismissal, changeTitle, changeValues
} from '@domains/coaching/lib/coach/coach.js'
import { resolvePending } from '@domains/coaching/lib/coach/coach-api.js'
import { confirmSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Check } from '@shared/ui/controls.jsx'
import { Insights } from './Insights.jsx'

export function ReviewCard({ p, S, update, toast, refresh }) {
  const marked = useMemo(() => markStale(p, S), [p, S])
  const usable = applicable(marked)
  const [accepted, setAccepted] = useState(() => new Set(usable.map(c => c.id)))
  const toggle = id => setAccepted(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const apply = () => {
    const ids = [...accepted].filter(id => usable.some(c => c.id === id))
    if (!ids.length) { discard(); return }
    try {
      update(s => {
        const res = applyChangeSet(s, marked, ids)
        appendChat(s, { role: 'coach', kind: 'applied', ref: res.logId, text: tn('Applied {0} change to your plan.', 'Applied {0} changes to your plan.', ids.length) })
      })
      resolvePending({ accepted: ids, rejected: marked.changes.filter(c => !ids.includes(c.id)).map(c => c.id) }).catch(() => {})
      toast(tn('{0} change applied', '{0} changes applied', ids.length))
      refresh()
    } catch (e) { toast(e.message || t('Could not apply those changes')) }
  }
  const discard = () => confirmSheet({
    title: t('Dismiss these suggestions?'), message: t('Nothing changes, and the Coach will remember you turned these down.'),
    confirmText: t('Dismiss'), danger: true,
    onConfirm: () => {
      update(s => { const ref = recordDismissal(s, marked); appendChat(s, { role: 'coach', kind: 'dismissed', ref, text: t('Got it. I won’t suggest these again without new evidence.') }) })
      resolvePending({ dismissed: true }).catch(() => {})
      refresh()
    }
  })

  return <div className="msg coach" style={{ maxWidth: '100%', width: '100%' }}>
    <div className="pcard">
      <div className="pcard-hd">
        <div className="pcard-eyebrow">{t('Suggestions')}</div>
        <h2 className="pcard-h">{tn('{0} suggestion', '{0} suggestions', marked.changes.length)}</h2>
        {!!marked.summary && <p className="pcard-sum">{marked.summary}</p>}
        {!!marked.evidence?.sessions && <p className="pcard-sum" style={{ fontSize: 13 }}>
          {t('Based on your last {0} sessions', marked.evidence.sessions)}{marked.evidence.from ? ` · ${fmtDate(marked.evidence.from)} – ${fmtDate(marked.evidence.to)}` : ''}
        </p>}
        {marked.planMoved && <p className="pcard-sum" style={{ fontSize: 13, color: 'var(--yellow)' }}>
          {t('Your plan changed since the Coach looked at it. Suggestions that no longer match are greyed out. Ask for a fresh review to see them again.')}
        </p>}
      </div>

      <Insights S={S} window={marked.evidence} />

      {marked.changes.map(c => {
        const stale = c.status === 'stale'
        return <ChangeRow key={c.id} c={c} S={S} stale={stale}>
          {!stale && <Check checked={accepted.has(c.id)} onChange={() => toggle(c.id)} />}
        </ChangeRow>
      })}

      <Notes notes={marked.notes} />

      <div className="pcard-note">{t('The Coach is not a doctor or a physiotherapist. If something hurts, ask a professional.')}</div>
      <div className="pcard-ft">
        <Button variant="primary" icon="check" onClick={apply}>
          {accepted.size ? tn('Apply {0} change', 'Apply {0} changes', accepted.size) : t('Apply nothing')}
        </Button>
        <Button onClick={discard}>{t('Dismiss all')}</Button>
      </div>
    </div>
  </div>
}

export function ChangeRow({ c, S, stale, badge, children }) {
  const vals = changeValues(c, S)
  return <div className={'pcard-chg' + (stale ? ' stale' : '') + (c.status === 'rejected' ? ' declined' : '')}>
    <div className="grow">
      <div className="pcard-chg-t">{changeTitle(c, S)}{c.routineName ? <span className="dim" style={{ fontWeight: 400 }}> · {c.routineName}</span> : null}</div>
      {vals && <div className="pcard-chg-v"><span className="tag">{vals.before}</span><Icon name="chevronRight" style={{ fontSize: 12, color: 'var(--label-3)' }} /><span className="tag acc">{vals.after}</span></div>}
      <div className="pcard-chg-w">{c.why}</div>
      {stale && <div className="pcard-chg-stale">{t('Doesn’t match your plan any more, so it can’t be applied.')}</div>}
    </div>
    {badge}
    {children}
  </div>
}

export const Notes = ({ notes }) => !!notes?.length && <div className="pcard-notes">
  {notes.map((n, i) => <div key={i}><Icon name="lightbulb" />{n}</div>)}
</div>