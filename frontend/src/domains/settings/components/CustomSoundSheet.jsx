// Sheets for choosing a custom rest alarm audio file or Android system notification ringtone.
import React, { useEffect, useState } from 'react'
import { Section, Row, Button } from '@shared/ui/controls.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  listNotificationSounds,
  previewSystemSound,
  stopSystemSoundPreview,
  pickCustomAlarmSound,
} from '@domains/workout/lib/sound-bridge.js'

export function SystemNotifSoundSheet({ S, update, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [sounds, setSounds] = useState([])
  const [loading, setLoading] = useState(true)
  const currentUri = S.notifSoundUri || ''

  useEffect(() => {
    listNotificationSounds().then(list => {
      setSounds(list)
      setLoading(false)
    }).catch(() => setLoading(false))
    return () => { stopSystemSoundPreview().catch(() => {}) }
  }, [])

  const pick = item => {
    previewSystemSound(item.uri).catch(() => {})
    update(s => {
      s.notifSoundUri = item.uri || null
      s.notifSoundName = item.title || null
    })
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-extrabold text-[#0a090a] dark:text-white">
          {isFa ? 'زنگ نوتیفیکیشن سیستم' : 'System notification sound'}
        </h3>
        <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
          {isFa ? 'برای شنیدن پیش‌نمایش، روی هر زنگ ضربه بزنید.' : 'Tap any tone to preview it.'}
        </p>
      </div>

      <Section>
        <Row
          icon="bell"
          iconTint="#155dfc"
          title={isFa ? 'زنگ پیش‌فرض گوشی' : 'Phone default'}
          accessory={!currentUri ? 'check' : 'none'}
          onClick={() => pick({ uri: '', title: null })}
        />
        {loading && (
          <div className="px-4 py-3 text-xs text-[#6b7280] dark:text-slate-400">
            {isFa ? 'در حال خواندن زنگ‌های گوشی…' : 'Loading system tones…'}
          </div>
        )}
        {!loading && sounds.slice(0, 24).map(item => (
          <Row
            key={item.uri}
            icon="speaker"
            iconTint="#7131f5"
            title={item.title}
            accessory={currentUri === item.uri ? 'check' : 'none'}
            onClick={() => pick(item)}
          />
        ))}
      </Section>

      <Button variant="primary" onClick={close}>
        {isFa ? 'تأیید' : 'Done'}
      </Button>
    </div>
  )
}

export function CustomAlarmSoundSheet({ S, update, toast, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const currentName = S.alarmSoundName || (isFa ? 'صدای پیش‌فرض بیوپاد' : 'BioPad default')

  useEffect(() => () => { stopSystemSoundPreview().catch(() => {}) }, [])

  const onChoose = async () => {
    const picked = await pickCustomAlarmSound()
    if (!picked) return
    update(s => {
      s.alarmSoundUri = picked.uri
      s.alarmSoundName = picked.name
    })
    toast?.(isFa ? `صدای سفارشی «${picked.name}» ذخیره شد.` : `Custom alarm "${picked.name}" saved.`)
  }

  const onPreview = () => {
    previewSystemSound(S.alarmSoundUri || '').catch(() => {})
  }

  const onReset = () => {
    update(s => {
      s.alarmSoundUri = null
      s.alarmSoundName = null
    })
    toast?.(isFa ? 'صدای آلارم به حالت پیش‌فرض برگشت.' : 'Alarm sound reset to default.')
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-extrabold text-[#0a090a] dark:text-white">
          {isFa ? 'صدای سفارشی آلارم استراحت' : 'Custom rest alarm sound'}
        </h3>
        <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
          {isFa ? `انتخاب فعلی: ${currentName}` : `Current: ${currentName}`}
        </p>
      </div>

      <Section>
        <Row
          icon="play"
          iconTint="#155dfc"
          title={isFa ? 'پخش پیش‌نمایش' : 'Preview sound'}
          onClick={onPreview}
        />
        <Row
          icon="folder"
          iconTint="#7131f5"
          title={isFa ? 'انتخاب فایل صوتی از گوشی' : 'Choose audio file from device'}
          subtitle={isFa ? 'MP3، WAV یا OGG' : 'MP3, WAV, or OGG'}
          accessory="chevron"
          onClick={onChoose}
        />
        {S.alarmSoundUri && (
          <Row
            icon="reset"
            iconTint="#ef4444"
            title={isFa ? 'بازگشت به صدای پیش‌فرض' : 'Reset to default'}
            onClick={onReset}
          />
        )}
      </Section>

      <Button variant="primary" onClick={close}>
        {isFa ? 'بستن' : 'Done'}
      </Button>
    </div>
  )
}
