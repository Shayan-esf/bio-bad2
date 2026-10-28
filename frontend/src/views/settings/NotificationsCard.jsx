import React, { useState, useEffect } from 'react'
import { DEF } from '../../store/core/useStore.js'
import { Section, Row, SelectRow, Switch, Button } from '../../components/ui/controls.jsx'
import { t, getLang, baseLang } from '../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { localTZ } from '../../lib/i18n/format.js'
import { MOBILE, syncReminder } from '../../lib/app/mobile.js'
import { pushSupported, enablePush, disablePush, sendTestPush, syncPushSubscription } from '../../lib/app/push.js'
import { NUDGE_COPY, NUDGE_TONES, toneOf } from '../../lib/app/nudge.js'

export default function NotificationsCard({ S, update, toast }) {
  if (MOBILE) return <MobileReminderCard S={S} update={update} toast={toast} />
  return <PushCard S={S} update={update} toast={toast} />
}

export { NotificationsCard }

// Mobile build: the reminder is a native local notification scheduled on planned weekdays —
// no push server involved. The schedule itself is (re)synced by the store on every persist;
// this card only owns the OS permission prompt when the switch turns on.
export function MobileReminderCard({ S, update, toast }) {
  const setReminder = patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })
  const toggle = async () => {
    const on = !S.reminder?.on
    if (on) {
      const ok = await syncReminder({ ...S, reminder: { ...(S.reminder || DEF.reminder), on: true } }, true)
      if (!ok) { toast(t('Could not change notification settings')); return }
    }
    setReminder({ on })
  }
  return (
    <>
      <Section
        title={t('Notifications')}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
      >
        <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
          <Switch checked={!!S.reminder?.on} onChange={toggle} />
        </Row>
        {S.reminder?.on && (
          <Row icon="clock" iconTint="var(--purple)" title={t('Reminder time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.time || DEF.reminder.time}
              onChange={e => setReminder({ time: e.target.value })}
            />
          </Row>
        )}
        {S.reminder?.on && (
          <Row icon="sun" iconTint="var(--amber)" title={t('Morning recovery check-in')}>
            <Switch
              checked={S.reminder?.morningCheckIn !== false}
              onChange={() => setReminder({ morningCheckIn: S.reminder?.morningCheckIn === false ? true : false })}
            />
          </Row>
        )}
        {S.reminder?.on && S.reminder?.morningCheckIn !== false && (
          <Row icon="clock" iconTint="var(--blue)" title={t('Check-in time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.morningTime || '07:30'}
              onChange={e => setReminder({ morningTime: e.target.value })}
            />
          </Row>
        )}
        {S.reminder?.on && <NudgeRows S={S} setReminder={setReminder} />}
      </Section>
      <WaterReminderSection S={S} setReminder={setReminder} />
    </>
  )
}

// The missed-workout nudge (lib/app/nudge.js): a switch and its tone, under the reminder they ride
// on — the server sends it with the same push (or the phone schedules it beside the reminder).
export function NudgeRows({ S, setReminder }) {
  const r = S.reminder || {}
  return (
    <>
      <Row icon="bell" iconTint="var(--red)" title={t('Nudge me when I skip a planned workout')}>
        <Switch checked={!!r.nudge} onChange={() => setReminder({ nudge: !r.nudge })} />
      </Row>
      {r.nudge && (
        <SelectRow
          icon="chat"
          iconTint="var(--blue)"
          title={t('Nudge tone')}
          value={toneOf(r)}
          onChange={v => setReminder({ tone: v })}
          options={NUDGE_TONES.map(k => ({ value: k, label: toneLabel(k), subtitle: t(NUDGE_COPY[k].title) }))}
        />
      )}
    </>
  )
}

const toneLabel = k => k === 'guilt' ? t('Guilt trip') : k === 'drill' ? t('Drill sergeant') : t('Friendly')
const nudgeNote = S => S.reminder?.nudge
  ? ' ' + t('One nudge in the evening of a planned day with nothing logged, between 20:00 and 21:30. After 3 missed days in a row it goes quiet until your next workout.')
  : ''

export function PushCard({ S, update, toast }) {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const supported = pushSupported()

  // "On" means the server holds this browser's subscription, not merely that the browser has
  // one: a row the instance dropped (dead send, rebuilt db.json) left the switch on with nothing
  // ever arriving. syncPushSubscription re-registers on the way; if the server cannot be asked
  // (offline), the browser's side is the best answer available.
  useEffect(() => {
    if (!supported) return
    let gone = false
    syncPushSubscription()
      .then(ok => { if (!gone) setOn(ok) })
      .catch(() => navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()).then(sub => { if (!gone) setOn(!!sub) }).catch(() => {}))
    return () => { gone = true }
  }, [supported])

  const toggle = async v => {
    setBusy(true)
    try {
      if (!v) { await disablePush(); setOn(false); toast(t('Notifications off')) }
      else { await enablePush(); setOn(true); toast(t('Notifications on')) }
    } catch (e) { toast(e.message || t('Could not change notification settings')) }
    setBusy(false)
  }
  const test = async () => {
    try { await sendTestPush(); toast(t('Test sent! Should pop up any second')) }
    catch (e) { toast(e.message || t('Test failed')) }
  }

  if (!supported) return (
    <Section title={t('Notifications')}>
      <Row icon="bellSlash" iconTint="var(--grey)" title={t('Not supported in this browser.')} />
    </Section>
  )

  return (
    <>
      <Section
        title={t('Notifications')}
        footer={on && S.reminder?.on
          ? t("Only sent on days you have a routine planned and haven't logged a workout yet.") +
            (S.reminder?.tz ? ' ' + t('Timezone: {0} (auto-detected, updates if you travel).', S.reminder.tz) : '') +
            nudgeNote(S)
          : null}
      >
        <Row icon="bell" iconTint="var(--red)" title={t('Push notifications')} subtitle={t('Rest-timer alerts, even if openGym is closed.')}>
          <Switch checked={on} disabled={busy} onChange={toggle} />
        </Row>
        {on && (
          <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
            <Switch checked={!!S.reminder?.on} onChange={() => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), on: !s.reminder?.on, tz: localTZ() } })} />
          </Row>
        )}
        {on && S.reminder?.on && (
          <Row icon="clock" iconTint="var(--purple)" title={t('Reminder time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.time || DEF.reminder.time}
              onChange={e => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), time: e.target.value, tz: localTZ() } })}
            />
          </Row>
        )}
        {on && S.reminder?.on && (
          <Row icon="sun" iconTint="var(--amber)" title={t('Morning recovery check-in')}>
            <Switch
              checked={S.reminder?.morningCheckIn !== false}
              onChange={() => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), morningCheckIn: s.reminder?.morningCheckIn === false ? true : false, tz: localTZ() } })}
            />
          </Row>
        )}
        {on && S.reminder?.on && S.reminder?.morningCheckIn !== false && (
          <Row icon="clock" iconTint="var(--blue)" title={t('Check-in time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.morningTime || '07:30'}
              onChange={e => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), morningTime: e.target.value, tz: localTZ() } })}
            />
          </Row>
        )}
        {on && S.reminder?.on && (
          <NudgeRows S={S} setReminder={patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })} />
        )}
      </Section>
      <WaterReminderSection S={S} setReminder={patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })} />
      {on && (
        <div style={{ marginTop: -12, marginBottom: 22 }}>
          <Button size="sm" icon="bell" onClick={test}>{t('Send test notification')}</Button>
        </div>
      )}
    </>
  )
}

export function WaterReminderSection({ S, setReminder }) {
  const r = S.reminder || {}
  const lang = getLang()
  const isFa = baseLang(lang) === 'fa'
  const isWaterOn = !!r.waterReminder
  const intervalHours = r.waterIntervalHours || 2
  const startTime = r.waterStartTime || '08:00'
  const endTime = r.waterEndTime || '22:00'

  return (
    <Section
      title={isFa ? 'یادآور نوشیدن آب و هیدراتاسیون' : 'Hydration & Water Reminder'}
      footer={
        isWaterOn
          ? (isFa
              ? `ارسال اعلان منظم هر ${toPersianDigits(intervalHours)} ساعت از ${toPersianDigits(startTime)} الی ${toPersianDigits(endTime)} برای تامین آب مورد نیاز عضلات.`
              : `Periodic water alerts every ${intervalHours} hours between ${startTime} and ${endTime}.`)
          : null
      }
    >
      <Row
        icon="drop"
        iconTint="#0284C7"
        title={isFa ? 'یادآور نوشیدن آب در طول روز' : 'Daily Water Reminder'}
        subtitle={isFa ? 'اعلان منظم برای نوشیدن آب و حفظ شادابی' : 'Stay hydrated with smart periodic reminders'}
      >
        <Switch
          checked={isWaterOn}
          onChange={v => setReminder({ waterReminder: v })}
        />
      </Row>

      {isWaterOn && (
        <>
          <SelectRow
            icon="timer"
            iconTint="var(--teal)"
            title={isFa ? 'فاصله زمانی یادآوری' : 'Reminder interval'}
            value={String(intervalHours)}
            onChange={v => setReminder({ waterIntervalHours: Number(v) })}
            options={[
              { value: '1', label: isFa ? 'هر ۱ ساعت' : 'Every 1 hour' },
              { value: '1.5', label: isFa ? 'هر ۱٫۵ ساعت' : 'Every 1.5 hours' },
              { value: '2', label: isFa ? 'هر ۲ ساعت (پیشنهادی)' : 'Every 2 hours (Recommended)' },
              { value: '2.5', label: isFa ? 'هر ۲٫۵ ساعت' : 'Every 2.5 hours' },
              { value: '3', label: isFa ? 'هر ۳ ساعت' : 'Every 3 hours' },
            ]}
          />

          <Row
            icon="clock"
            iconTint="var(--purple)"
            title={isFa ? 'بازه زمانی فعال (شروع و پایان)' : 'Active hours'}
            subtitle={isFa ? 'در ساعات خواب هیچ اعلانی ارسال نخواهد شد' : 'No alerts during quiet sleep hours'}
          >
            <div className="flex items-center gap-1.5" dir="ltr">
              <input
                type="time"
                className="timef"
                value={startTime}
                onChange={e => setReminder({ waterStartTime: e.target.value })}
              />
              <span className="text-[12px] text-[var(--label-3)] font-bold px-1">{isFa ? 'تا' : 'to'}</span>
              <input
                type="time"
                className="timef"
                value={endTime}
                onChange={e => setReminder({ waterEndTime: e.target.value })}
              />
            </div>
          </Row>
        </>
      )}
    </Section>
  )
}
