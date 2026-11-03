import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { closeThenNav } from '@app/lib/nav.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import {
  coachAvailable, hasConsent, emptyCoach, appendChat, recordTiming,
  canRevert, revertLast
} from '@domains/coaching/lib/coach/coach.js'
import { useCoachStatus, requestReview, requestDebrief, requestPlan, refinePlan, jobErrorText, awaitedJob, settleAwaited, JOB_ERRORS } from '@domains/coaching/lib/coach/coach-api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { Row } from '@shared/ui/controls.jsx'
import { HistorySheet } from './ProposalHistory.jsx'
import { CohortSheet } from './CohortSheet.jsx'
import { cadenceLabel, cadenceSheet } from './CadenceSheet.jsx'

export function useCoachChat({}) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const config = useStore(s => s.config)
  const coachLocal = useStore(s => s.coachLocal)
  const update = useStore(s => s.update)
  const storeReady = useStore(s => s.ready)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const { job, pending, cap, loading, lastError, last, refresh, maxMessageLen } = useCoachStatus(true)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)
  const prevJob = useRef(null)
  const coachMode = coachLocal?.mode

  const ok = coachAvailable(config, user, { demo: DEMO, mobile: MOBILE, coachMode })
  const ready = ok && hasConsent(S) && !!S.coach?.profile
  // Not before the store has loaded: a cold start straight on #/coach would otherwise read an
  // empty state, decide there is no consent, and bounce a consenting user into the intake.
  useEffect(() => {
    if (!storeReady) return
    if (!ok) nav('/home', { replace: true })
    else if (!ready) nav('/coach/intake', { replace: true })
  }, [storeReady, ok, ready])

  // A job that ends is either a proposal, "nothing to change", or a failure. The server tells
  // the client none of that directly — the job simply stops appearing — so the transition is
  // read here, once, and written into the thread as the Coach's reply. Two ways to see it end:
  // the job was seen running and is now gone, or the run this app started (its id came back
  // from the start request) is already the server's last outcome — a provider that refuses the
  // connection fails the run before the first status poll, and it is never seen running at all.
  useEffect(() => {
    if (loading) return
    const was = prevJob.current
    prevJob.current = job
    if (job) return
    const mine = awaitedJob()
    const endedUnseen = !was && !!mine && last?.id === mine
    if (!was && !endedUnseen) return
    settleAwaited(was ? was.id : mine)
    const ms = was?.startedAt ? Date.now() - was.startedAt : 0
    update(s => {
      // A run that ended unseen has no duration worth learning from.
      if (was) recordTiming(s, ms)
      if (!pending) {
        const cls = lastError?.errorClass || (last?.outcome === 'failed' ? (last.errorClass || 'internal') : null)
        appendChat(s, cls
          ? { role: 'coach', kind: 'error', text: jobErrorText(cls, lastError?.detail) }
          : { role: 'coach', kind: 'nochange', text: last?.reading
            ? last.reading
            : t('I looked through everything and there is nothing I would change right now. Keep it up, and ask me again after a few more sessions.') })
      }
    })
  }, [job, pending, loading, last?.id])

  useEffect(() => { if (typeof endRef.current?.scrollIntoView === 'function') endRef.current.scrollIntoView({ block: 'end' }) }, [S.coach?.chat?.length, !!job, !!pending])

  const coach = S.coach || emptyCoach()
  const community = !!config?.coach?.community && !DEMO && !(MOBILE && coachMode === 'byok')

  const send = async () => {
    const msg = text.trim()
    if (!msg || busy) return
    setBusy(true)
    try {
      // A message about a proposed plan refines it. With no plan at all — the first attempt
      // failed, or nothing was ever built — the message asks for one; a review would only
      // answer that there is no workout to look at, which is how people got stuck.
      if (pending?.kind === 'create' || !(S.routines || []).length) await refinePlan(msg)
      else await requestReview(msg)
      update(s => appendChat(s, { role: 'user', kind: 'text', text: msg }))
      setText('')
      refresh()
    } catch (e) {
      // A server that refuses the job says so in English, with its class beside it: the class
      // picks the translated line. One with no line here ('shared') keeps the server's words.
      toast(JOB_ERRORS[e.data?.code] || e.message || t('Could not ask the Coach'))
    }
    setBusy(false)
  }

  const ask = async (fn, line) => {
    setBusy(true)
    try {
      await fn()
      update(s => appendChat(s, { role: 'user', kind: 'text', text: line }))
      refresh()
    } catch (e) { toast(JOB_ERRORS[e.data?.code] || e.message || t('Could not ask the Coach')) }
    setBusy(false)
  }
  const askReview = () => ask(() => requestReview(''), t('Have a look at my training and tell me what you would change.'))
  const lastWorkout = (S.workouts || []).filter(w => w && w.d).at(-1) || null
  const askDebrief = () => ask(() => requestDebrief(lastWorkout?.id || null), lastWorkout?.name
    ? t('How did my {0} session go?', lastWorkout.name)
    : t('How did my last workout go?'))
  const askNewPlan = () => ask(() => requestPlan(coach.profile), t('Build me a fresh plan from my answers.'))
  const askImprove = r => ask(
    () => requestReview(t('Focus only on my routine “{0}”. Improve it: exercise choice, order, sets and reps, rep ranges, progression. Leave the other routines alone.', r.name)),
    t('Improve my routine “{0}”.', r.name))

  const pickRoutine = () => openSheet(close => <div className="chat-menu">
    <h3>{t('Improve which routine?')}</h3>
    <div className="sect-b">
      {(S.routines || []).map(r => <Row key={r.id} icon={glyphOf(r.emoji)} iconTint="var(--acc)" title={r.name} subtitle={tn('{0} exercise', '{0} exercises', (r.ex || []).length)} accessory="chevron" onClick={() => { close(); askImprove(r) }} />)}
      {!(S.routines || []).length && <div className="chat-empty">{t('You don’t have any routines yet. Ask the Coach for a plan first.')}</div>}
    </div>
    <div style={{ height: 10 }} />
  </div>)

  const showHistory = () => openSheet(close => <HistorySheet S={S} close={close} openSheet={openSheet} />)
  const showCohort = () => openSheet(() => <CohortSheet S={S} update={update} toast={toast} />)

  const idle = !job && !pending
  const menu = () => openSheet(close => <div className="chat-menu">
    <h3>{t('Coach')}</h3>
    <div className="sect-b">
      {idle && <Row icon="sparkles" iconTint="var(--acc)" title={t('Ask for a review')} subtitle={t('What would the Coach change after your last sessions?')} accessory="chevron" onClick={() => { close(); askReview() }} />}
      {idle && !!lastWorkout && <Row icon="checkCircle" iconTint="var(--green)" title={t('Review my last workout')} subtitle={t('What went well, what to watch, what to do next time')} accessory="chevron" onClick={() => { close(); askDebrief() }} />}
      {idle && !!(S.routines || []).length && <Row icon="wrench" iconTint="var(--orange)" title={t('Improve a routine')} subtitle={t('Pick one; the Coach works on just that')} accessory="chevron" onClick={() => { close(); pickRoutine() }} />}
      {community && <Row icon="person" iconTint="var(--teal)" title={t('Compare with others here')} subtitle={t('Anonymous medians from this instance')} accessory="chevron" onClick={() => { close(); showCohort() }} />}
      <Row icon="history" iconTint="var(--blue)" title={t('Everything the Coach proposed')} subtitle={t('Plans, suggestions and debriefs, kept')} accessory="chevron" onClick={() => { close(); showHistory() }} />
      {idle && <Row icon="clipboard" iconTint="var(--indigo)" title={t('Start a new plan')} subtitle={t('A fresh plan from your answers; your workouts stay')} accessory="chevron" onClick={() => { close(); askNewPlan() }} />}
      <Row icon="pencil" iconTint="var(--indigo)" title={t('Edit my answers')} subtitle={t('Goal, days, equipment, limits')} accessory="chevron" onClick={() => closeThenNav(close, '/coach/intake?edit=1')} />
      <Row icon="clock" iconTint="var(--purple)" title={t('Automatic reviews')} subtitle={cadenceLabel(coach)} accessory="chevron" onClick={() => { close(); cadenceSheet(openSheet, update) }} />
      {canRevert(S) && <Row icon="reset" iconTint="var(--blue)" title={t('Undo the last Coach changes')} accessory="chevron" onClick={() => { close(); doRevert() }} />}
    </div>
    <div style={{ height: 10 }} />
  </div>)

  const doRevert = () => confirmSheet({
    title: t('Undo the last Coach changes?'),
    message: t('Your plan goes back to how it was before you accepted them. Workouts you have logged since are untouched.'),
    confirmText: t('Undo'),
    onConfirm: () => {
      let ok = false
      update(s => { ok = revertLast(s); if (ok) appendChat(s, { role: 'coach', kind: 'reverted', text: t('Done! Your plan is back to how it was before my last changes.') }) })
      toast(ok ? t('Plan restored') : t('Nothing to undo'))
    }
  })

  const status = job ? t('thinking…') : pending ? t('has a suggestion for you') : t('here when you need it')
  const placeholder = pending?.kind === 'create'
    ? t('What should change?')
    : job ? t('Coach is thinking…') : t('Message the Coach…')

  return {
    nav, S, config, coachLocal, update, toast, openSheet, job, pending, cap, loading, lastError, last, refresh, maxMessageLen,
    text, setText, busy, endRef, ready, coach, community, lastWorkout,
    send, askReview, askDebrief, askNewPlan, pickRoutine, showHistory, showCohort, idle, menu, doRevert, status, placeholder
  }
}