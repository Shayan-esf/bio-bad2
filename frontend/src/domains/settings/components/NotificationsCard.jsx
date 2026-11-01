import React, { useState, useEffect } from 'react'
import { DEF } from '@store/core/useStore.js'
import { Section, Row, SelectRow, Switch, Button } from '@shared/ui/controls.jsx'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import { MOBILE, syncReminder } from '@app/lib/mobile.js'
import { pushSupported, enablePush, disablePush, sendTestPush, syncPushSubscription } from '@app/lib/push.js'
import { NUDGE_COPY, NUDGE_TONES, toneOf } from '@app/lib/nudge.js'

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
        {S.reminder?.on && (
          <NudgeRows S={S} setReminder={setReminder} />
        )}
      </Section>
      <WaterReminderSection S={S} setReminder={setReminder} />
    </>
  )
}

function NudgeRows({ S, setReminder }) {
  const r = S.reminder || {}
  const days = r.nudgeDays ?? 3
  const tone = toneOf(r.nudgeTone)
  return (
    <>
      <SelectRow
        icon="moon"
        iconTint="var(--teal)"
        title={t('Inactivity nudge')}
        value={String(days)}
        onChange={v => setReminder({ nudgeDays: Number(v) })}
        options={[
          { value: '0', label: t('Off') },
          { value: '2', label: t('After {0} days without a workout', 2) },
          { value: '3', label: t('After {0} days without a workout', 3) },
          { value: '5', label: t('After {0} days without a workout', 5) },
          { value: '7', label: t('After {0} days without a workout', 7) },
        ]}
      />
      {days > 0 && (
        <SelectRow
          icon="sparkles"
          iconTint="var(--acc)"
          title={t('Nudge personality')}
          value={tone}
          onChange={v => setReminder({ nudgeTone: v })}
          options={NUDGE_TONES.map(id => ({ value: id, label: t(NUDGE_COPY[id].name) }))}
        />
      )}
    </>
  )
}

function nudgeNote(S) {
  const r = S.reminder || {}
  const days = r.nudgeDays ?? 3
  if (!days) return ''
  const tone = toneOf(r.nudgeTone)
  return ' ' + t('Sends an inactivity nudge after {0} rest days ({1}).', days, t(NUDGE_COPY[tone].name))
}

export function PushCard({ S, update, toast }) {
  const supported = pushSupported()
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supported) return
    let gone = false
    syncPushSubscription()
      .then(ok => { if (!gone) setOn(!!ok) })
      .catch(() => {})
    return () => { gone = true }
  }, [supported])

  if (!supported) return null

  const toggle = async () => {
    setBusy(true)
    try {
      if (on) {
        await disablePush()
        setOn(false)
        toast(t('Push notifications disabled'))
      } else {
        const ok = await enablePush()
        setOn(ok)
        if (ok) {
          update(s => { s.reminder = { ...(s.reminder || DEF.reminder), on: true, tz: localTZ() } })
          toast(t('Push notifications enabled'))
        } else {
          toast(t('Could not enable push notifications — check browser permissions'))
        }
      }
    } finally {
      setBusy(false)
    }
  }

  const test = async () => {
    try {
      const ok = await sendTestPush()
      if (ok) toast(t('Test notification sent'))
      else toast(t('Could not send test notification'))
    } catch {
      toast(t('Could not send test notification'))
    }
  }

  return (
    <>
      <Section
        title={t('Notifications')}
        footer={on && S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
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
