// Sheets for choosing a custom rest alarm audio file or Android system notification ringtone.
import React, { useEffect, useState } from 'react'
import { Section, Button } from '@shared/ui/controls.jsx'
import { SettingsOptionRow } from './SettingsIllustration.jsx'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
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
          {t("System notification sound")}
        </h3>
        <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
          {t("Tap any tone to preview it.")}
        </p>
      </div>

      <Section>
        <SettingsOptionRow
          illustration="reminders"
          title={t("Phone default")}
          accessory={!currentUri ? 'check' : 'none'}
          onClick={() => pick({ uri: '', title: null })}
        />
        {loading && (
          <div className="px-4 py-3 text-xs text-[#6b7280] dark:text-slate-400">
            {t("Loading system tones…")}
          </div>
        )}
        {!loading && sounds.slice(0, 24).map(item => (
          <SettingsOptionRow
            key={item.uri}
            illustration="sound-wave"
            title={item.title}
            accessory={currentUri === item.uri ? 'check' : 'none'}
            onClick={() => pick(item)}
          />
        ))}
      </Section>

      <Button variant="primary" onClick={close}>
        {t("Done")}
      </Button>
    </div>
  )
}

export function CustomAlarmSoundSheet({ S, update, toast, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const currentName = S.alarmSoundName || (t("BioPad default"))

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
    toast?.(t("Alarm sound reset to default."))
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-extrabold text-[#0a090a] dark:text-white">
          {t("Custom rest alarm sound")}
        </h3>
        <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
          {isFa ? `انتخاب فعلی: ${currentName}` : `Current: ${currentName}`}
        </p>
      </div>

      <Section>
        <SettingsOptionRow
          illustration="tour"
          title={t("Preview sound")}
          onClick={onPreview}
        />
        <SettingsOptionRow
          illustration="data"
          title={t("Choose audio file from device")}
          subtitle={t("MP3, WAV, or OGG")}
          accessory="chevron"
          onClick={onChoose}
        />
        {S.alarmSoundUri && (
          <SettingsOptionRow
            illustration="sync"
            title={t("Reset to default")}
            onClick={onReset}
          />
        )}
      </Section>

      <Button variant="primary" onClick={close}>
        {t("Done")}
      </Button>
    </div>
  )
}
