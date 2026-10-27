import React from 'react'
import Icon from '../../../../components/ui/Icon.jsx'

export default function OnboardingProgressBar({
  step = 1,
  totalSteps = 4,
  title = 'همراه · روز اول',
  voiceEnabled = true,
  onToggleVoice,
  onBack,
  canGoBack = true,
}) {
  const percent = Math.round((step / totalSteps) * 100)

  return (
    <div className="w-full shrink-0 select-none" style={{ direction: 'rtl' }}>
      {/* 1. Thin Smooth Progress Bar at Very Top */}
      <div className="w-full h-1 bg-black/5 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* 2. Header Strip */}
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left: Voice/Audio Toggle Button (LTR/RTL friendly) */}
        <button
          type="button"
          onClick={onToggleVoice}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            voiceEnabled
              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20'
              : 'bg-black/5 dark:bg-white/5 text-gray-400 dark:text-gray-500 hover:bg-black/10'
          }`}
          title={voiceEnabled ? 'صدا فعال' : 'صدا غیرفعال'}
          aria-label={voiceEnabled ? 'صدا فعال' : 'صدا غیرفعال'}
        >
          <Icon name={voiceEnabled ? 'volume2' : 'volumeX'} size={18} />
        </button>

        {/* Center: Title / Day Badge */}
        <span className="text-[13px] font-bold text-gray-400 dark:text-gray-400 tracking-tight">
          {title}
        </span>

        {/* Right: Back Button */}
        {canGoBack ? (
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-black/10 transition-colors cursor-pointer"
            aria-label="بازگشت"
          >
            <Icon name="chevronRight" size={18} />
          </button>
        ) : (
          <div className="w-9 h-9" />
        )}
      </div>
    </div>
  )
}
