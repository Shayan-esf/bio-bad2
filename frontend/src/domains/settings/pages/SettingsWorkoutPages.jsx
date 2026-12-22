import React, { forwardRef, useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section, Switch, Segmented, Button } from '@shared/ui/controls.jsx'
import { SettingsOptionRow, SettingsOptionSelectRow } from '../components/SettingsIllustration.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { canScheduleExactAlarms, openExactAlarmSettings } from '@domains/workout/lib/sound-bridge.js'
import AlertsShowcase from '../components/AlertsShowcase.jsx'
import { SystemNotifSoundSheet, CustomAlarmSoundSheet } from '../components/CustomSoundSheet.jsx'
import { REST_MAX, REST_PAUSE_MIN, REST_PAUSE_MAX, fmtRest, fmtDuration } from '@domains/workout/lib/progression/duration.js'
import { durationSheet } from '@shared/ui/DurationWheel.jsx'
import { effortOf } from '@domains/workout/lib/history/history.js'
import { workoutControls } from '@domains/workout/lib/workout-controls.js'
import { unlock, chime, playOnSilentSupported, vibrateSupported, appleTouchDevice } from '@app/lib/sound.js'
import { REST_SOUND_IDS, restSoundOf } from '@domains/workout/lib/rest-sounds.js'
import { MOBILE } from '@app/lib/mobile.js'

export const EFFORT_ROWS = [
  ['0', '10', 'Nothing left, went to failure'],
  ['1', '9', 'One more rep in the tank'],
  ['2', '8', 'Two more reps'],
  ['3', '7', 'Three more reps'],
  ['4+', '≤6', 'Easy, warm-up territory'],
]
export const EFFORT_TYPICAL = 2

export const REST_SOUND_LABEL = { chime: 'Chime (louder)', classic: 'Classic beeps', bell: 'Bell', beep: 'Beep-beep', whistle: 'Whistle', soft: 'Soft' }
export const REST_SOUND_HINT = {
  classic: 'The quieter three-beep sound from before 1.3.9, instead of the louder chime.',
  bell: 'Ding-dong. Rest is over, class is in.',
  beep: 'Your sports watch, calling you back.',
  whistle: 'Coach wants you back on the bar.',
  soft: 'Gentle, for headphones or a quiet room.',
}

export function pickRestSound(id) {
  unlock(true)
  useStore.getState().update(s => { s.restSound = id; s.classicChime = id === 'classic' })
  chime(true, id)
}

export function RestSoundSheet({ close }) {
  const S = useStore(s => s.S)
  const cur = restSoundOf(S)
  return <>
    <h3>{t('Sound')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Tap one to hear it.')}</div>
    <Section>
      {REST_SOUND_IDS.map(id => <SettingsOptionRow key={id} illustration={id === 'whistle' ? 'whistle' : id === 'bell' ? 'reminders' : 'sound-wave'} title={t(REST_SOUND_LABEL[id])}
        subtitle={REST_SOUND_HINT[id] ? t(REST_SOUND_HINT[id]) : null} accessory={id === cur ? 'check' : 'none'}
        onClick={() => pickRestSound(id)} />)}
    </Section>
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const restSoundSheet = () => useUI.getState().openSheet(close => <RestSoundSheet close={close} />)

export function effortHelpSheet() {
  useUI.getState().openSheet(close => <>
    <h3>{t('Effort per set')}</h3>
    <div className="muted small" style={{ lineHeight: 1.5 }}>
      {t('How hard a set was, logged next to weight and reps. Two scales for the same judgement, counted from opposite ends.')}
    </div>
    <div className="efftbl">
      <div className="r hd"><span className="n">{t('RIR')}</span><span className="n">{t('RPE')}</span><span className="f">{t('How it felt')}</span></div>
      {EFFORT_ROWS.map(([rir, rpe, feel], i) => (
        <div key={rir} className={'r' + (i === EFFORT_TYPICAL ? ' on' : '')}>
          <span className="n">{rir}</span><span className="n">{rpe}</span><span className="f">{t(feel)}</span>
        </div>
      ))}
    </div>
    <div className="dim small" style={{ lineHeight: 1.5, display: 'grid', gap: 8 }}>
      <div>{t('RIR counts the reps you left in the tank; RPE reads the same effort off a 10-point scale, so RPE ≈ 10 − RIR. Pick whichever you already think in.')}</div>
      <div>{t('The highlighted row is where most working sets land. Sets you have already logged keep their own scale, and nothing else reads the value, so progression and estimated 1RM are unaffected.')}</div>
    </div>
    <div style={{ height: 8 }} />
  </>)
}

export function SettingsWorkoutPage({ S, update, open, wakeOK }) {
  const layout = ['list', 'compact', 'focus'].includes(S.workoutView) ? S.workoutView : 'cards'

  const restRow = <SettingsOptionRow illustration="rest-timer" title={t('Rest timer')} value={fmtRest(S.restSec)} accessory="chevron"
    onClick={() => durationSheet({
      title: t('Rest timer'), value: S.restSec, max: REST_MAX, off: t('Off'),
      footer: t('Scroll to 0:00 to turn the rest timer off.'),
      onDone: v => update(s => { s.restSec = v }),
    })} />

  const restPauseRow = <SettingsOptionRow illustration="energy" title={t('Rest-pause rest')} value={fmtDuration(S.restPauseSec || 15)} accessory="chevron"
    onClick={() => durationSheet({
      title: t('Rest-pause rest'), value: S.restPauseSec || 15, min: REST_PAUSE_MIN, max: REST_PAUSE_MAX,
      footer: t('The short break between the bursts of a rest-pause set.'),
      onDone: v => update(s => { s.restPauseSec = v }),
    })} />

  return <>
    <Section title={t('Rest')} footer={t('Each exercise can have its own rest too. Set it in the exercise settings of a routine.')}>
      {restRow}
      {restPauseRow}
    </Section>
    <Section title={t('Logging')}>
      <SettingsOptionRow illustration="effort-gauge" title={t('Effort per set')}>
        <button className="helpbtn" aria-label={t('What are RIR and RPE?')} onClick={effortHelpSheet}><Icon name="info" /></button>
        <Segmented className="seg-inline"
          options={[{ value: 'none', label: t('Off') }, { value: 'rir', label: t('RIR') }, { value: 'rpe', label: t('RPE') }]}
          value={effortOf(S)} onChange={v => update(s => { s.effort = v; delete s.showRir })} />
      </SettingsOptionRow>
      <SettingsOptionSelectRow illustration="history" title={t('Shown under each exercise')}
        value={S.logRef === 'best' ? 'best' : 'last'} onChange={v => update(s => { s.logRef = v })}
        options={[
          { value: 'last', label: t('Last time'), subtitle: t('What you did the last time, in that routine.') },
          { value: 'best', label: t('Best set'), subtitle: t('Your heaviest set of the exercise, from any workout.') },
        ]} />
      <SettingsOptionRow illustration="theme-density" title={t('Layout')}>
        <Segmented className="seg-inline"
          options={[{ value: 'cards', label: t('Cards') }, { value: 'list', label: t('List') }, { value: 'compact', label: t('Compact') }, { value: 'focus', label: t('Focus') }]}
          value={layout} onChange={v => update(s => { s.workoutView = v })} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="collapse-exercises" title={t('Collapse completed exercises')}
        subtitle={t('In List and Compact, a finished exercise folds into one line.')}>
        <Switch aria-label={t('Collapse completed exercises')} checked={!!S.collapseCompleted}
          onChange={v => update(s => { s.collapseCompleted = v; if (s.active) delete s.active.collapseCompleted })} />
      </SettingsOptionRow>
    </Section>
    <Section title={t('Before and during')}>
      <SettingsOptionRow illustration="scale" title={t('Weigh in before workouts')}
        subtitle={t('Asks for your body weight when a workout starts. Off starts the session straight away.')}>
        <Switch checked={S.weighIn !== false} onChange={v => update(s => { s.weighIn = v })} />
      </SettingsOptionRow>
      {(wakeOK || !MOBILE) && (
        <SettingsOptionRow illustration="screen-awake" title={t('Keep screen awake')}
          subtitle={wakeOK ? t('The screen stays on while a workout is running, so you don’t have to unlock your phone between sets.') : t('Not supported in this browser.')}>
          <Switch checked={wakeOK && S.keepAwake !== false} disabled={!wakeOK}
            onChange={v => update(s => { s.keepAwake = v })} />
        </SettingsOptionRow>
      )}
      <SettingsOptionRow illustration="exercise-art" title={t('Exercise animations')}>
        <Segmented className="seg-inline"
          options={[{ value: 'full', label: t('Full') }, { value: 'mini', label: t('Small') }, { value: 'off', label: t('Hidden') }]}
          value={S.gifSize === 'mini' || S.gifSize === 'off' ? S.gifSize : 'full'}
          onChange={v => update(s => { s.gifSize = v })} />
      </SettingsOptionRow>
    </Section>
    <Section>
      <SettingsOptionRow illustration="fine-tuning" title={t('Fine-tuning')} subtitle={t('Buttons, timed sets')} accessory="chevron" onClick={() => open('advanced')} />
    </Section>
  </>
}

export function SettingsAdvancedPage({ S, update }) {
  const wc = workoutControls(S)
  const setWc = (k, v) => update(s => { s.wc = { ...workoutControls(s), [k]: v } })

  return <>
    <Section title={t('Sessions and timed sets')}>
      <SettingsOptionSelectRow illustration="questionnaire" title={t('Planned sessions start from')}
        value={S.startFrom === 'last' ? 'last' : 'plan'} onChange={v => update(s => { s.startFrom = v })}
        options={[
          { value: 'plan', label: t('Your plan'), subtitle: t('The routine’s sets and reps. Your history decides the weight.') },
          { value: 'last', label: t('Your last session'), subtitle: t('The reps you logged last time in that routine, carried over.') },
        ]} />
      <SettingsOptionRow illustration="clock" title={t('Keep timing after target')}
        subtitle={t('Timed sets continue up to 15 extra minutes. Tap Done to log the actual duration.')}>
        <Switch aria-label={t('Keep timing after target')} checked={!!S.timedSetOvertime}
          onChange={v => update(s => { s.timedSetOvertime = v })} />
      </SettingsOptionRow>
    </Section>
    <Section title={t('Buttons on the workout screen')} footer={t('Everything hidden here stays one tap away: the ⋯ button of an exercise and the number of a set.')}>
      <SettingsOptionRow illustration="rep-stepper" title={t('Weight and reps buttons')} subtitle={t('Off: tap the number and type it')}>
        <Switch checked={wc.steppers} onChange={v => setWc('steppers', v)} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="energy" title={t('Drop and burst shortcuts on every set')}>
        <Switch checked={wc.setShortcuts} onChange={v => setWc('setShortcuts', v)} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="swipe-action" title={t('Swipe actions')} subtitle={t('Sets, routines and the loop: left removes, right copies')}>
        <Switch aria-label={t('Swipe actions')} checked={wc.swipeSets} onChange={v => setWc('swipeSets', v)} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="exercise-chips" title={t('Exercise chips at the top')} subtitle={t('A numbered dot per exercise, filled as you go. Tap one to jump there.')}>
        <Switch aria-label={t('Exercise chips at the top')} checked={wc.exerciseChips} onChange={v => setWc('exerciseChips', v)} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="superset-link" title={t('Superset buttons in the exercise header')}>
        <Switch checked={wc.pairButtons} onChange={v => setWc('pairButtons', v)} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="fine-tuning" title={t('Move, swap and remove buttons below the exercise')}>
        <Switch checked={wc.exerciseButtons} onChange={v => setWc('exerciseButtons', v)} />
      </SettingsOptionRow>
    </Section>
  </>
}

export function SettingsAlertsPage({ S, update, android, toast }) {
  const canVibrate = vibrateSupported()
  const iPhone = appleTouchDevice()
  const isFa = baseLang(getLang()) === 'fa'
  const [exactAllowed, setExactAllowed] = useState(true)

  useEffect(() => {
    if (!MOBILE || !android) return
    canScheduleExactAlarms().then(setExactAllowed).catch(() => setExactAllowed(true))
  }, [android])

  const openCustomAlarm = () => {
    useUI.getState().openSheet(close => <CustomAlarmSoundSheet S={S} update={update} toast={toast} close={close} />)
  }
  const openSystemSound = () => {
    useUI.getState().openSheet(close => <SystemNotifSoundSheet S={S} update={update} close={close} />)
  }

  return <>
    <AlertsShowcase alarmStyle={S.alarmStyle || 'loud'} restGlow={S.restGlow !== false} />

    {MOBILE && android && !exactAllowed && (
      <div className="my-3 rounded-2xl border border-amber-500/30 bg-[#fef3c7] p-3.5 text-xs text-[#92400e] dark:bg-amber-950/50 dark:text-amber-200">
        <div className="font-bold">
          {t("Exact alarm permission is off")}
        </div>
        <p className="mt-1 leading-relaxed">
          {isFa
            ? 'برای اینکه آلارم پایان استراحت وقتی صفحه گوشی خاموش است دقیقاً سر ثانیه زنگ بزند، دسترسی آلارم دقیق را فعال کنید.'
            : 'Enable Exact Alarms in Android settings so rest timers ring on time with the screen locked.'}
        </p>
        <button
          type="button"
          className="mt-2 rounded-full bg-[#0a090a] px-3.5 py-1.5 text-[11px] font-bold text-white dark:bg-white dark:text-[#0a090a]"
          onClick={() => openExactAlarmSettings().catch(() => {})}
        >
          {t("Open system settings")}
        </button>
      </div>
    )}

    <Section title={t('When a rest ends')}>
      <SettingsOptionRow illustration="sound-wave" title={t('Play a sound')}>
        <Switch checked={!!S.sound} onChange={v => { if (v) unlock(true); update(s => { s.sound = v }) }} />
      </SettingsOptionRow>
      <SettingsOptionRow illustration="reminders" title={t("Alarm style")}>
        <Segmented
          className="seg-inline"
          options={[
            { value: 'loud', label: t("Loud") },
            { value: 'quiet', label: t("Quiet") },
            { value: 'vibrate', label: t("Vibrate") },
          ]}
          value={S.alarmStyle || 'loud'}
          onChange={v => update(s => { s.alarmStyle = v })}
        />
      </SettingsOptionRow>
      {S.sound && <SettingsOptionRow illustration="sound-wave" title={t('Sound')} value={t(REST_SOUND_LABEL[restSoundOf(S)])}
        accessory="chevron" onClick={restSoundSheet} />}
      {MOBILE && android && S.sound && (
        <SettingsOptionRow
          illustration="data"
          title={t("Custom alarm file")}
          value={S.alarmSoundName || (t("Default"))}
          accessory="chevron"
          onClick={openCustomAlarm}
        />
      )}
      {MOBILE && android && (
        <SettingsOptionRow
          illustration="alerts"
          title={t("Notification ringtone")}
          value={S.notifSoundName || (t("Default"))}
          accessory="chevron"
          onClick={openSystemSound}
        />
      )}
      {S.sound && playOnSilentSupported() && (
        <SettingsOptionRow illustration="silent-alerts" title={t('Play even on silent')}
          subtitle={<>{t('Music playing on this phone stops during a workout and does not resume by itself.')}<br />{t('iPhone only')}</>}>
          <Switch checked={!!S.soundOnSilent} onChange={v => update(s => { s.soundOnSilent = v })} />
        </SettingsOptionRow>
      )}
    </Section>
    <Section footer={!canVibrate && iPhone ? t('iPhone doesn’t let openGym vibrate. A sound or a flash does the job.') : null}>
      <SettingsOptionRow illustration="phone-vibrate" title={t('Vibrate')} className={canVibrate ? '' : 'dis'}
        subtitle={canVibrate ? null : iPhone ? t('Not on iPhone') : t('Not supported in this browser.')}>
        <Switch checked={canVibrate && S.vibrate !== false} disabled={!canVibrate} onChange={v => update(s => { s.vibrate = v })} />
      </SettingsOptionRow>
      {MOBILE && android && canVibrate && S.vibrate !== false && (
        <SettingsOptionRow illustration="phone-vibrate" title={t('Vibrate on silent too')}
          subtitle={t('The end of a rest or a hold buzzes like an alarm, even in silent mode.')}>
          <Switch checked={!!S.vibrateOnSilent} onChange={v => update(s => { s.vibrateOnSilent = v })} />
        </SettingsOptionRow>
      )}
      <SettingsOptionRow illustration="sun" title={t('Flash the screen')}>
        <Switch checked={!!S.timerFlash} onChange={v => update(s => { s.timerFlash = v })} />
      </SettingsOptionRow>
      <SettingsOptionRow
        illustration="theme-modes"
        title={t("Rest-end edge glow")}
        subtitle={t("Subtle BioPad perimeter glow when rest finishes")}
      >
        <Switch
          checked={S.restGlow !== false}
          onChange={v => {
            update(s => { s.restGlow = v })
            if (v) window.dispatchEvent(new CustomEvent('biopad:rest-glow'))
          }}
        />
      </SettingsOptionRow>
      <SettingsOptionRow
        illustration="alerts"
        title={t("Toast feedback sound")}
        subtitle={t("Subtle chime on quick in-app confirmations")}
      >
        <Switch checked={!!S.toastSound} onChange={v => update(s => { s.toastSound = v })} />
      </SettingsOptionRow>
    </Section>
  </>
}
