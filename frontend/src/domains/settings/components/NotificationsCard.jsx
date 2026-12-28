import React, { useState, useEffect } from 'react'
import { DEF } from '@store/core/useStore.js'
import { Section, Switch, Button } from '@shared/ui/controls.jsx'
import SettingsIllustration, { SettingsOptionRow, SettingsOptionSelectRow } from './SettingsIllustration.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import { MOBILE, ensureNotifyPermission, syncReminder } from '@app/lib/mobile.js'
import { pushSupported, enablePush, disablePush, sendTestPush, syncPushSubscription } from '@app/lib/push.js'
import { solarReminderOf } from '@domains/solar/lib/solar-model.js'
import { NUDGE_COPY, NUDGE_TONES, toneOf } from '@app/lib/nudge.js'
import { isAndroidPush } from '@app/lib/android-push.js'
import AndroidPushSettings from './AndroidPushSettings.jsx'
import { CustomReminderModal, CUSTOM_REMINDER_CATEGORIES, REMINDER_PRESETS } from './CustomReminderModal.jsx'
export { CustomReminderModal, CUSTOM_REMINDER_CATEGORIES, REMINDER_PRESETS }

export default function NotificationsCard({ S, update, toast }) {
  if (MOBILE) return <MobileReminderCard S={S} update={update} toast={toast} />
  return <PushCard S={S} update={update} toast={toast} />
}

export { NotificationsCard }

// Mobile build: the reminder is a native local notification scheduled on planned weekdays
export function MobileReminderCard({ S, update, toast }) {
  const fa = baseLang(getLang()) === 'fa'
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
      {isAndroidPush() && <AndroidPushSettings S={S} update={update} toast={toast} />}
      <Section
        title={t("Workout reminders")}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
      >
        <SettingsOptionRow illustration="training-days" title={t('Workout day reminder')}>
          <Switch
            checked={!!S.reminder?.on}
            onChange={toggle}
          />
        </SettingsOptionRow>
        {S.reminder?.on && (
          <SettingsOptionRow illustration="clock" title={t('Reminder time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.time || DEF.reminder.time}
              onChange={e => setReminder({ time: e.target.value })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && (
          <SettingsOptionRow illustration="sun" title={t('Morning recovery check-in')}>
            <Switch
              checked={S.reminder?.morningCheckIn !== false}
              onChange={() => setReminder({ morningCheckIn: S.reminder?.morningCheckIn === false ? true : false })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && S.reminder?.morningCheckIn !== false && (
          <SettingsOptionRow illustration="clock" title={t('Check-in time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.morningTime || DEF.reminder.morningTime || '07:30'}
              onChange={e => setReminder({ morningTime: e.target.value })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && (
          <NudgeRows S={S} setReminder={setReminder} />
        )}
        <SettingsOptionRow
          illustration="coach"
          title={t("Smart workout reminder")}
          subtitle={t("Adapts reminder time to your usual training hour")}
        >
          <Switch
            checked={!!S.smartReminder}
            onChange={v => update(s => { s.smartReminder = v })}
          />
        </SettingsOptionRow>
      </Section>

      <Section title={t("Progress photo reminder")}>
        <SettingsOptionRow
          illustration="camera"
          title={t("Periodic progress photo")}
          subtitle={t("Regular body check-in reminder every 14 days")}
        >
          <Switch
            checked={!!S.progressReminder?.on}
            onChange={v => update(s => { s.progressReminder = { ...(s.progressReminder || { days: 14, time: '09:00' }), on: v } })}
          />
        </SettingsOptionRow>
        {S.progressReminder?.on && (
          <SettingsOptionRow illustration="clock" title={t("Reminder time")}>
            <input
              type="time"
              className="timef"
              value={S.progressReminder?.time || '09:00'}
              onChange={e => update(s => { s.progressReminder = { ...(s.progressReminder || { on: true, days: 14 }), time: e.target.value } })}
            />
          </SettingsOptionRow>
        )}
      </Section>

      <Section title={t("Service reminders")}>
        {[
          ['/fasting', t("End of fast"), S.fasting?.reminder],
          ['/glp1', t("GLP-1 treatment companion"), S.glp1?.protocol?.reminderEnabled],
          ['/solar', t("Solar session"), solarReminderOf(S).on],
        ].map(([route, title, enabled]) => (
          <SettingsOptionRow key={route} illustration="clock" title={title}
            value={enabled ? t('On') : t('Off')}
            accessory="chevron" onClick={() => { window.location.hash = route }} />
        ))}
      </Section>
      <WaterReminderSection S={S} setReminder={setReminder} />

      <CustomRemindersSection S={S} update={update} toast={toast} />
    </>
  )
}

const TONE_LABEL = {
  friendly: 'Friendly',
  guilt: 'Guilt trip',
  drill: 'Drill sergeant',
}

function NudgeRows({ S, setReminder }) {
  const r = S.reminder || {}
  return (
    <>
      <SettingsOptionRow illustration="theme-moon" title={t('Nudge me when I skip a planned workout')}>
        <Switch checked={!!r.nudge} onChange={value => setReminder({ nudge: value })} />
      </SettingsOptionRow>
      {r.nudge && (
        <SettingsOptionSelectRow
          illustration="updates"
          title={t('Nudge tone')}
          value={toneOf(r)}
          onChange={value => setReminder({ tone: value })}
          options={NUDGE_TONES.map(id => ({ value: id, label: t(TONE_LABEL[id] || NUDGE_COPY[id].title) }))}
        />
      )}
    </>
  )
}

function nudgeNote(S) {
  if (!S.reminder?.nudge) return ''
  return baseLang(getLang()) === 'fa'
    ? ' برای جلسات انجام‌نشده، یادآوری عصرگاهی تا سه نوبت ارسال می‌شود.'
    : ' After 3 missed days in a row it goes quiet until your next workout.'
}

export function PushCard({ S, update, toast }) {
  const supported = pushSupported()
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const lang = getLang()
  const isFa = baseLang(lang) === 'fa'
  const fa = isFa

  useEffect(() => {
    if (!supported) return
    let gone = false
    syncPushSubscription()
      .then(ok => { if (!gone) setOn(!!ok) })
      .catch(() => {})
    return () => { gone = true }
  }, [supported])

  const setReminder = patch => update(s => { s.reminder = { ...(s.reminder || DEF.reminder), ...patch, tz: localTZ() } })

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
          setReminder({ on: true })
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
      {!supported && (
        <div className="card p-3.5 mb-4 border border-amber-500/20 bg-amber-500/5 rounded-2xl flex items-start gap-2.5 shadow-xs">
          <div className="text-amber-500 mt-0.5 flex-none">
            <SettingsIllustration name="reminders" size={28} />
          </div>
          <div className="text-[12px] text-[var(--label-2)] leading-relaxed">
            <span className="font-bold text-[var(--label)] block mb-0.5">
              {t("Browser push notifications unavailable")}
            </span>
            {isFa
              ? 'ارسال وب‌پوش نیازمند پروتکل امن HTTPS و مجوز مرورگر است. با این حال یادآورهای درون‌برنامه‌ای، تقویم و رویدادهای روزانه شما در اپلیکیشن فعال هستند.'
              : 'Web push alerts require HTTPS and browser permission. In-app reminders and daily scheduled events will remain active.'}
          </div>
        </div>
      )}

      {supported && (
        <Section
          title={t('Notifications')}
          footer={on && S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
        >
          <SettingsOptionRow illustration="reminders" title={t('Push notifications')} subtitle={t('Rest-timer alerts, even if openGym is closed.')}>
            <Switch checked={on} disabled={busy} onChange={toggle} />
          </SettingsOptionRow>
        </Section>
      )}

      <Section
        title={t("Daily & Workout Reminders")}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
      >
        <SettingsOptionRow illustration="training-days" title={t('Workout day reminder')}>
          <Switch
            checked={!!S.reminder?.on}
            onChange={() => setReminder({ on: !S.reminder?.on })}
          />
        </SettingsOptionRow>
        {S.reminder?.on && (
          <SettingsOptionRow illustration="clock" title={t('Reminder time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.time || DEF.reminder.time}
              onChange={e => setReminder({ time: e.target.value })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && (
          <SettingsOptionRow illustration="sun" title={t('Morning recovery check-in')}>
            <Switch
              checked={S.reminder?.morningCheckIn !== false}
              onChange={() => setReminder({ morningCheckIn: S.reminder?.morningCheckIn === false ? true : false })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && S.reminder?.morningCheckIn !== false && (
          <SettingsOptionRow illustration="clock" title={t('Check-in time')}>
            <input
              type="time"
              className="timef"
              value={S.reminder?.morningTime || DEF.reminder.morningTime || '07:30'}
              onChange={e => setReminder({ morningTime: e.target.value })}
            />
          </SettingsOptionRow>
        )}
        {S.reminder?.on && (
          <NudgeRows S={S} setReminder={setReminder} />
        )}
        <SettingsOptionRow
          illustration="coach"
          title={t("Smart workout reminder")}
          subtitle={t("Adapts reminder time to your usual training hour")}
        >
          <Switch
            checked={!!S.smartReminder}
            onChange={v => update(s => { s.smartReminder = v })}
          />
        </SettingsOptionRow>
      </Section>

      <Section title={t("Progress photo reminder")}>
        <SettingsOptionRow
          illustration="camera"
          title={t("Periodic progress photo")}
          subtitle={t("Regular body check-in reminder every 14 days")}
        >
          <Switch
            checked={!!S.progressReminder?.on}
            onChange={v => update(s => { s.progressReminder = { ...(s.progressReminder || { days: 14, time: '09:00' }), on: v } })}
          />
        </SettingsOptionRow>
        {S.progressReminder?.on && (
          <SettingsOptionRow illustration="clock" title={t("Reminder time")}>
            <input
              type="time"
              className="timef"
              value={S.progressReminder?.time || '09:00'}
              onChange={e => update(s => { s.progressReminder = { ...(s.progressReminder || { on: true, days: 14 }), time: e.target.value } })}
            />
          </SettingsOptionRow>
        )}
      </Section>

      <WaterReminderSection S={S} setReminder={setReminder} />

      {supported && on && (
        <div style={{ marginTop: -12, marginBottom: 22 }}>
          <Button size="sm" icon="bell" onClick={test}>{t('Send test notification')}</Button>
        </div>
      )}

      <CustomRemindersSection S={S} update={update} toast={toast} />
    </>
  )
}

export function WaterReminderSection({ S, setReminder }) {
  const r = S.reminder || {}
  const lang = getLang()
  const isFa = baseLang(lang) === 'fa'
  const fa = isFa
  const isWaterOn = !!r.waterReminder
  const intervalHours = r.waterIntervalHours || 2
  const startTime = r.waterStartTime || '08:00'
  const endTime = r.waterEndTime || '22:00'

  return (
    <Section
      title={t("Hydration & Water Reminder")}
      footer={
        isWaterOn
          ? (isFa
              ? `ارسال اعلان منظم هر ${toPersianDigits(intervalHours)} ساعت از ${toPersianDigits(startTime)} الی ${toPersianDigits(endTime)} برای تامین آب مورد نیاز عضلات.`
              : `Periodic water alerts every ${intervalHours} hours between ${startTime} and ${endTime}.`)
          : null
      }
    >
      <SettingsOptionRow
        illustration="water"
        title={t("Daily Water Reminder")}
        subtitle={t("Stay hydrated with smart periodic reminders")}
      >
        <Switch
          checked={isWaterOn}
          onChange={async value => {
            if (value && MOBILE) await ensureNotifyPermission()
            setReminder({ waterReminder: value })
          }}
        />
      </SettingsOptionRow>

      {isWaterOn && (
        <>
          <SettingsOptionSelectRow
            illustration="rest-timer"
            title={t("Reminder interval")}
            value={String(intervalHours)}
            onChange={v => setReminder({ waterIntervalHours: Number(v) })}
            options={[
              { value: '1', label: t("Every 1 hour") },
              { value: '1.5', label: t("Every 1.5 hours") },
              { value: '2', label: t("Every 2 hours (Recommended)") },
              { value: '2.5', label: t("Every 2.5 hours") },
              { value: '3', label: t("Every 3 hours") },
            ]}
          />

          <SettingsOptionRow
            illustration="clock"
            title={t("Active hours")}
            subtitle={isFa ? `${toPersianDigits(startTime)} تا ${toPersianDigits(endTime)}` : `${startTime} to ${endTime}`}
          >
            <div className="flex items-center gap-1.5 flex-none">
              <input
                type="time"
                className="timef"
                value={startTime}
                onChange={e => setReminder({ waterStartTime: e.target.value })}
              />
              <span className="text-[12px] text-[var(--label-3)] font-bold px-1">{t("to")}</span>
              <input
                type="time"
                className="timef"
                value={endTime}
                onChange={e => setReminder({ waterEndTime: e.target.value })}
              />
            </div>
          </SettingsOptionRow>
        </>
      )}
    </Section>
  )
}

function formatDaysSummary(days, isFa) {
  if (!Array.isArray(days) || days.length === 0) {
    return t("No repeat")
  }
  if (days.length === 7) {
    return t("Every day")
  }
  const order = [6, 0, 1, 2, 3, 4, 5]
  const faNames = { 6: 'ش', 0: 'ی', 1: 'د', 2: 'س', 3: 'چ', 4: 'پ', 5: 'ج' }
  const enNames = { 6: 'Sat', 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri' }
  const activeSorted = order.filter(d => days.includes(d))
  return activeSorted.map(d => (isFa ? faNames[d] : enNames[d])).join('، ')
}

export function CustomRemindersSection({ S, update, toast }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const lang = getLang()
  const isFa = baseLang(lang) === 'fa'
  const fa = isFa
  const reminders = Array.isArray(S?.customReminders) ? S.customReminders : []

  const handleToggle = (id, checked) => {
    update(s => {
      s.customReminders = (s.customReminders || []).map(r => r.id === id ? { ...r, on: checked } : r)
    })
  }

  const handleDelete = id => {
    update(s => {
      s.customReminders = (s.customReminders || []).filter(r => r.id !== id)
    })
    toast?.(t("Reminder deleted"))
  }

  const handleSave = async item => {
    if (MOBILE && item.on) await ensureNotifyPermission()
    update(s => {
      const list = [...(s.customReminders || [])]
      const idx = list.findIndex(r => r.id === item.id)
      if (idx >= 0) {
        list[idx] = item
      } else {
        list.push(item)
      }
      s.customReminders = list
    })
    setModalOpen(false)
    setEditingItem(null)
    toast?.(t("Reminder saved"))
  }

  const handleOpenAdd = () => {
    setEditingItem(null)
    setModalOpen(true)
  }

  const handleOpenEdit = item => {
    setEditingItem(item)
    setModalOpen(true)
  }

  return (
    <div className="mt-6 mb-8">
      <div className="flex items-center justify-between mb-3 px-1">
        <div>
          <h2 className="text-[15px] font-extrabold text-[var(--label)]">
            {t("Custom Reminder Events")}
          </h2>
          <p className="text-[12px] text-[var(--label-2)] mt-0.5">
            {t("Scheduled alerts for supplements, hydration & workouts")}
          </p>
        </div>
        {reminders.length > 0 && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="plus" size={13} />
            <span>{t("Add")}</span>
          </button>
        )}
      </div>

      {reminders.length === 0 ? (
        <div className="card p-6 border border-dashed border-[var(--sep)] rounded-2xl bg-[var(--surface-1)] text-center my-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[var(--acc)]/10 text-[var(--acc)] flex items-center justify-center mx-auto mb-3 shadow-xs">
            <SettingsIllustration name="reminders" size={36} />
          </div>
          <h4 className="font-bold text-[15px] text-[var(--label)] mb-1">
            {t("No Reminder Events Added")}
          </h4>
          <p className="text-[12.5px] text-[var(--label-2)] max-w-xs mx-auto mb-4 leading-relaxed">
            {isFa
              ? 'برای مصرف مکمل، آب، زمان وعده‌ها، تمرین یا هر فعالیت دلخواه یادآور اختصاصی بسازید.'
              : 'Create custom scheduled reminders for supplements, hydration, meals, or workouts.'}
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="plus" size={15} />
            <span>{t("Add Reminder Event")}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {reminders.map(item => {
            const cat = CUSTOM_REMINDER_CATEGORIES.find(c => c.id === item.category) || CUSTOM_REMINDER_CATEGORIES[5]
            return (
              <div
                key={item.id}
                className="card p-3.5 border border-slate-200/60 dark:border-white/10 rounded-2xl bg-[var(--surface)] transition-all shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-none"
                    style={{ background: `color-mix(in srgb, ${cat.tint} 15%, transparent)`, color: cat.tint }}
                  >
                    <SettingsIllustration name={cat.illustration} size={32} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[13.5px] text-[var(--label)] truncate">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--label-3)] bg-[var(--surface-2)] px-2 py-0.5 rounded-md dir-ltr">
                        {isFa ? toPersianDigits(item.time) : item.time}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--label-2)] truncate mt-0.5">
                      {formatDaysSummary(item.days, isFa)}
                      {item.note ? ` • ${item.note}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-none">
                  <Switch
                    checked={item.on !== false}
                    onChange={val => handleToggle(item.id, val)}
                    aria-label={item.title}
                  />
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                    title={t("Edit")}
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500/70 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title={t("Delete")}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modalOpen && (
        <CustomReminderModal
          isOpen={modalOpen}
          initialData={editingItem}
          onClose={() => { setModalOpen(false); setEditingItem(null) }}
          onSave={handleSave}
          isFa={isFa}
        />
      )}
    </div>
  )
}
