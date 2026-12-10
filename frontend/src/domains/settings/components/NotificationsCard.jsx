import React, { useState, useEffect } from 'react'
import { DEF } from '@store/core/useStore.js'
import { Section, Row, SelectRow, Switch, Button } from '@shared/ui/controls.jsx'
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

export const CUSTOM_REMINDER_CATEGORIES = [
  { id: 'supplement', titleFa: 'مکمل و دارو', titleEn: 'Supplements', icon: 'pill', tint: '#8b5cf6' },
  { id: 'water', titleFa: 'نوشیدن آب', titleEn: 'Hydration', icon: 'drop', tint: '#0284c7' },
  { id: 'meal', titleFa: 'تغذیه و میان‌وعده', titleEn: 'Meal', icon: 'apple', tint: 'var(--blue)' },
  { id: 'workout', titleFa: 'تمرین و کشش', titleEn: 'Workout', icon: 'bolt', tint: '#f59e0b' },
  { id: 'sleep', titleFa: 'خواب و استراحت', titleEn: 'Sleep & Rest', icon: 'moon', tint: '#6366f1' },
  { id: 'custom', titleFa: 'سایر یادآورها', titleEn: 'Custom', icon: 'bell', tint: '#ec4899' },
]

export const REMINDER_PRESETS = [
  { titleFa: 'مصرف کراتین / مکمل', titleEn: 'Creatine / Supplement', category: 'supplement', time: '12:00' },
  { titleFa: 'نوشیدن ۲ لیوان آب', titleEn: 'Drink 2 glasses of water', category: 'water', time: '10:00' },
  { titleFa: 'میان‌وعده قبل تمرین', titleEn: 'Pre-workout snack', category: 'meal', time: '16:00' },
  { titleFa: 'کشش و موبیلیتی', titleEn: 'Stretching & Mobility', category: 'workout', time: '08:30' },
  { titleFa: 'خواب و خاموشی', titleEn: 'Bedtime & Wind-down', category: 'sleep', time: '23:00' },
]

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
        title={fa ? 'یادآوری‌های تمرین' : 'Workout reminders'}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
      >
        <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
          <Switch
            checked={!!S.reminder?.on}
            onChange={toggle}
          />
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
              value={S.reminder?.morningTime || DEF.reminder.morningTime || '07:30'}
              onChange={e => setReminder({ morningTime: e.target.value })}
            />
          </Row>
        )}
        {S.reminder?.on && (
          <NudgeRows S={S} setReminder={setReminder} />
        )}
        <Row
          icon="sparkles"
          iconTint="#155dfc"
          title={fa ? 'یادآور هوشمند تمرین' : 'Smart workout reminder'}
          subtitle={fa ? 'تنظیم خودکار زمان یادآور بر اساس ساعت معمول تمرین شما' : 'Adapts reminder time to your usual training hour'}
        >
          <Switch
            checked={!!S.smartReminder}
            onChange={v => update(s => { s.smartReminder = v })}
          />
        </Row>
      </Section>

      <Section title={fa ? 'یادآور عکس پیشرفت' : 'Progress photo reminder'}>
        <Row
          icon="image"
          iconTint="#ec4899"
          title={fa ? 'یادآور دوره‌ای عکس پیشرفت' : 'Periodic progress photo'}
          subtitle={fa ? 'ثبت منظم تغییرات بدنی هر ۱۴ روز یک‌بار' : 'Regular body check-in reminder every 14 days'}
        >
          <Switch
            checked={!!S.progressReminder?.on}
            onChange={v => update(s => { s.progressReminder = { ...(s.progressReminder || { days: 14, time: '09:00' }), on: v } })}
          />
        </Row>
        {S.progressReminder?.on && (
          <Row icon="clock" iconTint="#7131f5" title={fa ? 'ساعت یادآور' : 'Reminder time'}>
            <input
              type="time"
              className="timef"
              value={S.progressReminder?.time || '09:00'}
              onChange={e => update(s => { s.progressReminder = { ...(s.progressReminder || { on: true, days: 14 }), time: e.target.value } })}
            />
          </Row>
        )}
      </Section>

      <Section title={fa ? 'یادآوری سرویس‌ها' : 'Service reminders'}>
        {[
          ['/fasting', fa ? 'پایان ناشتایی' : 'End of fast', S.fasting?.reminder],
          ['/glp1', fa ? 'همراه درمان GLP-1' : 'GLP-1 treatment companion', S.glp1?.protocol?.reminderEnabled],
          ['/solar', fa ? 'جلسه سولار' : 'Solar session', solarReminderOf(S).on],
        ].map(([route, title, enabled]) => (
          <Row key={route} icon="clock" iconTint="var(--blue)" title={title}
            value={enabled ? t('On') : t('Off')}
            accessory="chevron" onClick={() => { window.location.hash = route }} />
        ))}
      </Section>
      <WaterReminderSection S={S} setReminder={setReminder} />

      <CustomRemindersSection S={S} update={update} toast={toast} />
    </>
  )
}

function NudgeRows({ S, setReminder }) {
  const r = S.reminder || {}
  const fa = baseLang(getLang()) === 'fa'
  return (
    <>
      <Row icon="moon" iconTint="var(--blue)" title={fa ? 'یادآوری جلسه انجام‌نشده' : 'Missed workout reminder'}>
        <Switch checked={!!r.nudge} onChange={value => setReminder({ nudge: value })} />
      </Row>
      {r.nudge && (
        <SelectRow
          icon="sparkles"
          iconTint="var(--blue)"
          title={t('Nudge personality')}
          value={toneOf(r)}
          onChange={value => setReminder({ tone: value })}
          options={NUDGE_TONES.map(id => ({ value: id, label: t(NUDGE_COPY[id].title) }))}
        />
      )}
    </>
  )
}

function nudgeNote(S) {
  if (!S.reminder?.nudge) return ''
  return baseLang(getLang()) === 'fa'
    ? ' برای جلسات انجام‌نشده، یادآوری عصرگاهی تا سه نوبت ارسال می‌شود.'
    : ' Missed sessions can trigger up to three evening reminders.'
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
            <Icon name="bell" size={18} />
          </div>
          <div className="text-[12px] text-[var(--label-2)] leading-relaxed">
            <span className="font-bold text-[var(--label)] block mb-0.5">
              {isFa ? 'اعلان‌های Push مرورگر غیرفعال است' : 'Browser push notifications unavailable'}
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
          <Row icon="bell" iconTint="var(--red)" title={t('Push notifications')} subtitle={t('Rest-timer alerts, even if openGym is closed.')}>
            <Switch checked={on} disabled={busy} onChange={toggle} />
          </Row>
        </Section>
      )}

      <Section
        title={isFa ? 'یادآورهای روزانه و تمرین' : 'Daily & Workout Reminders'}
        footer={S.reminder?.on ? t('Reminds you at this time on days that have a routine planned.') + nudgeNote(S) : null}
      >
        <Row icon="calendar" iconTint="var(--orange)" title={t('Workout day reminder')}>
          <Switch
            checked={!!S.reminder?.on}
            onChange={() => setReminder({ on: !S.reminder?.on })}
          />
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
              value={S.reminder?.morningTime || DEF.reminder.morningTime || '07:30'}
              onChange={e => setReminder({ morningTime: e.target.value })}
            />
          </Row>
        )}
        {S.reminder?.on && (
          <NudgeRows S={S} setReminder={setReminder} />
        )}
        <Row
          icon="sparkles"
          iconTint="#155dfc"
          title={fa ? 'یادآور هوشمند تمرین' : 'Smart workout reminder'}
          subtitle={fa ? 'تنظیم خودکار زمان یادآور بر اساس ساعت معمول تمرین شما' : 'Adapts reminder time to your usual training hour'}
        >
          <Switch
            checked={!!S.smartReminder}
            onChange={v => update(s => { s.smartReminder = v })}
          />
        </Row>
      </Section>

      <Section title={fa ? 'یادآور عکس پیشرفت' : 'Progress photo reminder'}>
        <Row
          icon="image"
          iconTint="#ec4899"
          title={fa ? 'یادآور دوره‌ای عکس پیشرفت' : 'Periodic progress photo'}
          subtitle={fa ? 'ثبت منظم تغییرات بدنی هر ۱۴ روز یک‌بار' : 'Regular body check-in reminder every 14 days'}
        >
          <Switch
            checked={!!S.progressReminder?.on}
            onChange={v => update(s => { s.progressReminder = { ...(s.progressReminder || { days: 14, time: '09:00' }), on: v } })}
          />
        </Row>
        {S.progressReminder?.on && (
          <Row icon="clock" iconTint="#7131f5" title={fa ? 'ساعت یادآور' : 'Reminder time'}>
            <input
              type="time"
              className="timef"
              value={S.progressReminder?.time || '09:00'}
              onChange={e => update(s => { s.progressReminder = { ...(s.progressReminder || { on: true, days: 14 }), time: e.target.value } })}
            />
          </Row>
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
          onChange={async value => {
            if (value && MOBILE) await ensureNotifyPermission()
            setReminder({ waterReminder: value })
          }}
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
            subtitle={isFa ? `${toPersianDigits(startTime)} تا ${toPersianDigits(endTime)}` : `${startTime} to ${endTime}`}
          >
            <div className="flex items-center gap-1.5 flex-none">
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

function formatDaysSummary(days, isFa) {
  if (!Array.isArray(days) || days.length === 0) {
    return isFa ? 'بدون تکرار' : 'No repeat'
  }
  if (days.length === 7) {
    return isFa ? 'هر روز' : 'Every day'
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
    toast?.(isFa ? 'یادآور با موفقیت حذف شد' : 'Reminder deleted')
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
    toast?.(isFa ? 'یادآور با موفقیت ذخیره شد' : 'Reminder saved')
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
            {isFa ? 'رویدادها و یادآورهای سفارشی' : 'Custom Reminder Events'}
          </h2>
          <p className="text-[12px] text-[var(--label-2)] mt-0.5">
            {isFa ? 'تنظیم یادآور برای مکمل، آب، تمرین و ریکاوری' : 'Scheduled alerts for supplements, hydration & workouts'}
          </p>
        </div>
        {reminders.length > 0 && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="btn btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold shadow-xs active:scale-95 transition-transform cursor-pointer"
          >
            <Icon name="plus" size={13} />
            <span>{isFa ? 'افزودن یادآور' : 'Add'}</span>
          </button>
        )}
      </div>

      {reminders.length === 0 ? (
        <div className="card p-6 border border-dashed border-[var(--sep)] rounded-2xl bg-[var(--surface-1)] text-center my-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[var(--acc)]/10 text-[var(--acc)] flex items-center justify-center mx-auto mb-3 shadow-xs">
            <Icon name="bell" size={26} />
          </div>
          <h4 className="font-bold text-[15px] text-[var(--label)] mb-1">
            {isFa ? 'هیچ رویداد یادآوری ثبت نشده است' : 'No Reminder Events Added'}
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
            <span>{isFa ? 'افزودن رویداد یادآور جدید' : 'Add Reminder Event'}</span>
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
                    <Icon name={cat.icon} size={18} />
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
                    title={isFa ? 'ویرایش' : 'Edit'}
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-red-500/70 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title={isFa ? 'حذف' : 'Delete'}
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

export function CustomReminderModal({ isOpen, initialData, onClose, onSave, isFa }) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [category, setCategory] = useState(initialData?.category || 'supplement')
  const [time, setTime] = useState(initialData?.time || '10:00')
  const [days, setDays] = useState(initialData?.days || [0, 1, 2, 3, 4, 5, 6])
  const [note, setNote] = useState(initialData?.note || '')

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '')
      setCategory(initialData.category || 'supplement')
      setTime(initialData.time || '10:00')
      setDays(initialData.days || [0, 1, 2, 3, 4, 5, 6])
      setNote(initialData.note || '')
    } else {
      setTitle('')
      setCategory('supplement')
      setTime('10:00')
      setDays([0, 1, 2, 3, 4, 5, 6])
      setNote('')
    }
  }, [initialData, isOpen])

  if (!isOpen) return null

  const dayButtons = [
    { id: 6, labelFa: 'شنبه', labelEn: 'Sat' },
    { id: 0, labelFa: 'یکشنبه', labelEn: 'Sun' },
    { id: 1, labelFa: 'دوشنبه', labelEn: 'Mon' },
    { id: 2, labelFa: 'سه‌شنبه', labelEn: 'Tue' },
    { id: 3, labelFa: 'چهارشنبه', labelEn: 'Wed' },
    { id: 4, labelFa: 'پنجشنبه', labelEn: 'Thu' },
    { id: 5, labelFa: 'جمعه', labelEn: 'Fri' },
  ]

  const toggleDay = dayId => {
    if (days.includes(dayId)) {
      if (days.length > 1) {
        setDays(days.filter(d => d !== dayId))
      }
    } else {
      setDays([...days, dayId])
    }
  }

  const handleApplyPreset = preset => {
    setTitle(isFa ? preset.titleFa : preset.titleEn)
    setCategory(preset.category)
    setTime(preset.time)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      id: initialData?.id || 'cr_' + Date.now(),
      title: title.trim(),
      category,
      time,
      days,
      note: note.trim(),
      on: initialData?.on !== undefined ? initialData.on : true,
      updatedAt: Date.now(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--sep)] rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--sep)] mb-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[var(--acc)]/10 text-[var(--acc)] flex items-center justify-center">
              <Icon name="bell" size={16} />
            </span>
            <h3 className="font-extrabold text-[15px] text-[var(--label)]">
              {initialData
                ? (isFa ? 'ویرایش رویداد یادآور' : 'Edit Reminder Event')
                : (isFa ? 'افزودن رویداد یادآور جدید' : 'New Reminder Event')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Quick Presets */}
        {!initialData && (
          <div className="mb-4">
            <label className="text-[11.5px] font-bold text-[var(--label-2)] block mb-1.5">
              {isFa ? 'نمونه‌های آماده:' : 'Quick Presets:'}
            </label>
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
              {REMINDER_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--label)] whitespace-nowrap active:scale-95 transition-transform hover:bg-[var(--surface-3)] cursor-pointer"
                >
                  {isFa ? p.titleFa : p.titleEn}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {isFa ? 'عنوان یادآور *' : 'Reminder Title *'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={isFa ? 'مثلاً: مصرف کراتین، نوشیدن آب...' : 'e.g. Creatine, drink water...'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] text-[var(--label)] focus:outline-hidden focus:border-[var(--acc)]"
            />
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1.5">
              {isFa ? 'دسته‌بندی:' : 'Category:'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CUSTOM_REMINDER_CATEGORIES.map(cat => {
                const isSelected = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--acc)] bg-[var(--acc)]/10 text-[var(--acc)]'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    <Icon name={cat.icon} size={16} />
                    <span className="truncate max-w-full">{isFa ? cat.titleFa : cat.titleEn}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {isFa ? 'زمان یادآوری:' : 'Reminder Time:'}
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={e => setTime(e.target.value)}
              className="timef w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[14px] text-[var(--label)] font-bold dir-ltr"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-bold text-[var(--label-2)]">
                {isFa ? 'روزهای تکرار:' : 'Repeat Days:'}
              </label>
              <button
                type="button"
                onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}
                className="text-[11px] font-bold text-[var(--acc)] hover:underline cursor-pointer"
              >
                {isFa ? 'همه روزها' : 'Every day'}
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {dayButtons.map(d => {
                const active = days.includes(d.id)
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDay(d.id)}
                    className={`py-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--acc)] text-white shadow-xs'
                        : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? d.labelFa : d.labelEn}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {isFa ? 'یادداشت یا توضیحات (اختیاری):' : 'Notes (optional):'}
            </label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={isFa ? 'مثلاً: همراه با یک لیوان آب و پروتئین' : 'e.g. With a glass of water'}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[12.5px] text-[var(--label)] focus:outline-hidden focus:border-[var(--acc)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[12.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="btn btn-primary px-5 py-2 rounded-xl text-[13px] font-bold shadow-xs active:scale-95 transition-transform cursor-pointer"
            >
              {isFa ? 'ذخیره یادآور' : 'Save Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
