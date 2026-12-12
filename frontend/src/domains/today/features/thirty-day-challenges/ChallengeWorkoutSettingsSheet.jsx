import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { vibrate } from '@app/lib/sound.js'

const SETTINGS_STORAGE_KEY = 'biopod_challenge_workout_settings'

export const DEFAULT_WORKOUT_SETTINGS = {
  darkMode: false,
  coachVoice: true,
  soundEffects: true,
  vibration: true,
  countdownBeforeEx: true,
  autoContinueAfterRest: true,
  keepScreenAwake: true,
  landscapeFullscreen: false,
}

export function loadWorkoutSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (raw) return { ...DEFAULT_WORKOUT_SETTINGS, ...JSON.parse(raw) }
  } catch {}
  return DEFAULT_WORKOUT_SETTINGS
}

export function saveWorkoutSettings(cfg) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(cfg))
  } catch {}
}

export default function ChallengeWorkoutSettingsSheet({ close }) {
  const [settings, setSettings] = useState(loadWorkoutSettings)

  const toggle = key => {
    vibrate?.(25)
    setSettings(prev => {
      const next = { ...prev, [key]: !prev[key] }
      saveWorkoutSettings(next)
      return next
    })
  }

  const items = [
    {
      key: 'darkMode',
      label: 'حالت تیره',
      icon: 'moon',
    },
    {
      key: 'coachVoice',
      label: 'صدای مربی',
      icon: 'speaker',
    },
    {
      key: 'soundEffects',
      label: 'افکت‌های صوتی',
      icon: 'music',
    },
    {
      key: 'vibration',
      label: 'لرزش',
      icon: 'sparkles',
    },
    {
      key: 'countdownBeforeEx',
      label: 'شمارش قبل از هر حرکت',
      icon: 'clock',
    },
    {
      key: 'autoContinueAfterRest',
      label: 'ادامۀ خودکار بعد از استراحت',
      icon: 'play',
    },
    {
      key: 'keepScreenAwake',
      label: 'صفحه روشن بمونه',
      icon: 'sun',
    },
    {
      key: 'landscapeFullscreen',
      label: 'پخش افقی و تمام صفحه',
      icon: 'expand',
    },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      onClick={close}
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md max-h-[85vh] bg-[var(--surface-1)] rounded-t-[32px] sm:rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col text-start"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Row */}
        <div className="flex items-center justify-between p-5 border-b border-black/5 dark:border-white/5 bg-[var(--surface-card)]">
          <h3 className="text-base font-black text-[var(--label)] m-0">
            تنظیمات تمرین
          </h3>
          <button
            type="button"
            onClick={close}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center text-xs cursor-pointer transition-colors"
            aria-label="بستن"
          >
            ✕
          </button>
        </div>

        {/* Toggle List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 divide-y divide-black/5 dark:divide-white/5">
          {items.map(it => {
            const isChecked = Boolean(settings[it.key])
            return (
              <button
                type="button"
                role="switch"
                aria-checked={isChecked}
                key={it.key}
                onClick={() => toggle(it.key)}
                className="flex w-full min-h-12 items-center justify-between pt-3.5 first:pt-0 cursor-pointer group text-start"
              >
                {/* Switch (Pill Toggle) on Start in RTL */}
                <div
                  className={`relative w-12 h-6.5 rounded-full transition-colors duration-200 ease-in-out shrink-0 p-0.5 ${
                    isChecked ? 'bg-black dark:bg-white' : 'bg-gray-300 dark:bg-zinc-700'
                  }`}
                  style={{ height: 26, width: 48 }}
                >
                  <div
                    className={`w-5.5 h-5.5 rounded-full bg-white dark:bg-black shadow-xs transform transition-transform duration-200 ease-in-out ${
                      isChecked ? '-translate-x-5.5' : 'translate-x-0'
                    }`}
                    style={{ height: 22, width: 22 }}
                  />
                </div>

                {/* Label & Icon on End */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-[var(--label)]">
                    {it.label}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] group-hover:text-[var(--label)] transition-colors">
                    <Icon name={it.icon} style={{ fontSize: 16 }} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
