import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { vibrate, vibrateSupported } from '@app/lib/sound.js'
import { useStore } from '@store/core/useStore.js'

export default function ChallengeWorkoutSettingsSheet({ close, onAbandon }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [confirmAbandon, setConfirmAbandon] = useState(false)

  const toggleDarkMode = () => {
    vibrate?.(25)
    update(s => { s.theme = s.theme === 'dark' ? 'light' : 'dark' })
  }

  const toggleSound = () => {
    vibrate?.(25)
    update(s => { s.sound = !s.sound })
  }

  const toggleVibrate = () => {
    vibrate?.(25)
    update(s => { s.vibrate = s.vibrate === false })
  }

  const toggleKeepAwake = () => {
    vibrate?.(25)
    update(s => { s.keepAwake = s.keepAwake === false })
  }

  const items = [
    {
      key: 'darkMode',
      label: 'حالت تیره',
      icon: 'moon',
      checked: S?.theme === 'dark',
      onToggle: toggleDarkMode,
    },
    {
      key: 'sound',
      label: 'صدا و افکت‌های صوتی',
      icon: 'speaker',
      checked: Boolean(S?.sound),
      onToggle: toggleSound,
    },
    ...(vibrateSupported() ? [{
      key: 'vibration',
      label: 'لرزش',
      icon: 'sparkles',
      checked: S?.vibrate !== false,
      onToggle: toggleVibrate,
    }] : []),
    {
      key: 'keepScreenAwake',
      label: 'صفحه روشن بمونه',
      icon: 'sun',
      checked: S?.keepAwake !== false,
      onToggle: toggleKeepAwake,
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
        <div className="px-4 sm:px-5 py-1.5 overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
          {items.map(it => {
            const isChecked = it.checked
            return (
              <button
                type="button"
                role="switch"
                aria-checked={isChecked}
                key={it.key}
                onClick={it.onToggle}
                className="flex w-full items-center justify-between py-3.5 cursor-pointer group text-start"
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

        {onAbandon && (
          <div className="shrink-0 p-4 border-t border-black/5 dark:border-white/5 bg-[var(--surface-card)]">
            {!confirmAbandon ? (
              <button
                type="button"
                onClick={() => {
                  vibrate?.(20)
                  setConfirmAbandon(true)
                }}
                className="w-full h-11 rounded-2xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Icon name="xmark" style={{ fontSize: 14 }} />
                <span>انصراف از تمرین</span>
              </button>
            ) : (
              <div className="space-y-2">
                <p className="m-0 pb-2 text-center text-xs font-bold text-[var(--label-2)]">
                  از انصراف و خروج از این تمرین مطمئنی؟
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAbandon(false)}
                    className="flex-1 h-10 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] text-xs font-extrabold cursor-pointer transition-colors"
                  >
                    بازگشت
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      vibrate?.(25)
                      close?.()
                      onAbandon()
                    }}
                    className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer transition-colors"
                  >
                    بله، انصراف از تمرین
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
