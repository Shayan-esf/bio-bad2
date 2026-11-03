// The conversation with the Coach.
//
// Everything the Coach does happens here: your answers as the opening message, a typing
// bubble while a job runs (with how long it usually takes), the plan or the suggestions as a
// card you page through, a composer to say what to change, and one button that imports the
// result. History stays in the thread — come back any time, ask for a review, refine again.
//
// The thread is `S.coach.chat` (small, synced) plus whatever is live right now from the
// status poll: a running job or a pending proposal. Nothing about the proposal is copied into
// the chat until a decision is made about it, so two devices can never disagree on what is
// pending. Once decided, the chat line carries a `ref` into `S.coach.log`, where the whole
// proposal — every change, accepted or not, the notes, the evidence — is kept, so saying yes
// or no never makes it disappear. Turning the Coach off is the admin's decision, not a control
// on this screen.
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import '@app/styles/coach.css'
import { useCoachChat } from './coach-chat/useCoachChat.jsx'
import { Bubble, Message, Typing } from './coach-chat/ChatMessages.jsx'
import { PlanCard } from './coach-chat/PlanCard.jsx'
import { ReviewCard } from './coach-chat/ReviewCard.jsx'
import { DebriefCard } from './coach-chat/DebriefCard.jsx'

export default function CoachChat() {
  const vm = useCoachChat({})
  const {
    nav, S, config, coachLocal, update, toast, openSheet, job, pending, cap, refresh, maxMessageLen,
    text, setText, busy, endRef, ready, coach, community, lastWorkout,
    send, askReview, askDebrief, pickRoutine, showCohort, idle, menu, status, placeholder
  } = vm
  if (!ready) return null

  return <div className="narrow chat">
    <div className="chat-hdr">
      <button className="iconbtn" onClick={() => nav('/plan')} aria-label={t('Back')}><Icon name="chevronLeft" /></button>
      <div className="chat-av"><Icon name="sparkles" /></div>
      <div className="grow">
        <h1>{t('Coach')}</h1>
        <div className={'chat-st' + (job ? ' live' : '')}>{status}</div>
      </div>
      <button className="iconbtn" onClick={menu} aria-label={t('More')}><Icon name="more" /></button>
    </div>

    <div className="msgs">
      <Bubble role="coach">{t('Hi, I’m your Coach. I build your plan from your answers and adjust it from what you actually log. Nothing changes until you say so.')}</Bubble>

      {(coach.chat || []).map(m => <Message key={m.id} m={m} S={S} profile={coach.profile} openSheet={openSheet} />)}

      {job && <Typing S={S} kind={job.kind} coachLocal={coachLocal} config={config} />}

      {pending && !job && (pending.kind === 'create'
        ? <PlanCard p={pending} S={S} update={update} toast={toast} nav={nav} refresh={refresh} />
        : pending.kind === 'debrief'
          ? <DebriefCard p={pending} S={S} update={update} toast={toast} refresh={refresh} />
          : <ReviewCard p={pending} S={S} update={update} toast={toast} refresh={refresh} />)}

      <div ref={endRef} />
    </div>

    <div className="composer">
      {idle && !busy && <div className="chips-row">
        <button className="qchip" onClick={askReview}><Icon name="sparkles" />{t('Review my training')}</button>
        {!!lastWorkout && <button className="qchip" onClick={askDebrief}><Icon name="checkCircle" />{t('Last workout')}</button>}
        {!!(S.routines || []).length && <button className="qchip" onClick={pickRoutine}><Icon name="wrench" />{t('Improve a routine')}</button>}
        {community && <button className="qchip" onClick={showCohort}><Icon name="person" />{t('Compare')}</button>}
      </div>}
      <div className="composer-in">
        <textarea rows={1} value={text} maxLength={maxMessageLen || 1000} placeholder={placeholder} disabled={!!job}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
        <button className="send" onClick={send} disabled={!text.trim() || busy || !!job} aria-label={t('Send')}><Icon name="arrowUp" /></button>
      </div>
      {cap?.limit > 0 && <div className="composer-cap">{t('{0} of {1} Coach runs used today', cap.used, cap.limit)}</div>}
    </div>
  </div>
}