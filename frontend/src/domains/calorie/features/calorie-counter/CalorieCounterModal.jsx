import { useState, useEffect } from 'react'
import { t } from '../../../../lib/i18n/i18n.js'
import { useUI } from '../../../../store/ui/useUI.js'
import Icon from '../../../../components/ui/Icon.jsx'

// Persian digit formatter
const toFa = (n, pad = 2) => String(n).padStart(pad, '0').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])

export default function CalorieCounterModal({ close }) {
  const { toast } = useUI()

  // Target time: initialize from persistent storage or 33 days 23 hrs 59 min 58 sec
  const [target] = useState(() => {
    try {
      const saved = localStorage.getItem('biopod_calorie_target')
      if (saved && Number(saved) > Date.now()) return Number(saved)
      const t0 = Date.now() + (33 * 86400 + 23 * 3600 + 59 * 60 + 58) * 1000
      localStorage.setItem('biopod_calorie_target', String(t0))
      return t0
    } catch {
      return Date.now() + (33 * 86400 + 23 * 3600 + 59 * 60 + 58) * 1000
    }
  })

  const [timeLeft, setTimeLeft] = useState(() => Math.max(0, Math.floor((target - Date.now()) / 1000)))

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((target - Date.now()) / 1000))
      setTimeLeft(remaining)
    }, 1000)
    return () => clearInterval(timer)
  }, [target])

  const days = Math.floor(timeLeft / 86400)
  const hours = Math.floor((timeLeft % 86400) / 3600)
  const minutes = Math.floor((timeLeft % 3600) / 60)
  const seconds = timeLeft % 60

  const handlePreviewClick = () => {
    toast(t('Trial version of Calorie Counter will be available soon.'))
    if (close) close()
  }

  return (
    <div className="calorie-modal" dir="rtl">
      {/* Close button */}
      <button className="calorie-modal-close" onClick={close} aria-label={t('Cancel')}>
        <Icon name="xmark" />
      </button>

      {/* Glow Mascot Section */}
      <div className="calorie-mascot-wrapper">
        <div className="calorie-mascot-glow" />
        <div className="calorie-mascot-badge">
          {/* Sparkles */}
          <span className="calorie-sparkle sparkle-tr">✦</span>
          <span className="calorie-sparkle sparkle-bl">✨</span>
          <span className="calorie-sparkle sparkle-tl">·</span>

          {/* BioPad Apple Mascot SVG */}
          <svg className="calorie-apple-svg" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="appleGrad" x1="12" y1="18" x2="60" y2="66" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34D399" />
                <stop offset="0.6" stopColor="#10B981" />
                <stop offset="1" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="leafGrad" x1="36" y1="8" x2="52" y2="24" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6EE7B7" />
                <stop offset="1" stopColor="#059669" />
              </linearGradient>
              <filter id="appleShadow" x="6" y="14" width="60" height="56" filterUnits="userSpaceOnUse">
                <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#059669" floodOpacity="0.32" />
              </filter>
            </defs>

            {/* Apple Stem */}
            <path
              d="M36 22C36.8 17.5 39.5 13.5 43.5 11"
              stroke="#047857"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* Apple Leaf */}
            <path
              d="M38 18C44 14 52 16 54 22C47.5 24 40.5 22 38 18Z"
              fill="url(#leafGrad)"
            />

            {/* Apple Body with Shadow */}
            <path
              filter="url(#appleShadow)"
              d="M36 25.5C31.5 21.5 22 21.5 16 27.5C9.5 34 10 47.5 17 56.5C22 62.5 29 65 36 62.5C43 65 50 62.5 55 56.5C62 47.5 62.5 34 56 27.5C50 21.5 40.5 21.5 36 25.5Z"
              fill="url(#appleGrad)"
            />

            {/* Shiny Gloss Highlight */}
            <path
              d="M21 30C17 35 17.5 42 19 46"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeOpacity="0.5"
            />
          </svg>
        </div>
      </div>

      {/* Title & Subtitle */}
      <h2 className="calorie-modal-title">{t('Calorie counter')}</h2>
      <p className="calorie-modal-sub">{t('Coming soon ...')}</p>

      {/* 4 Countdown Boxes */}
      <div className="calorie-countdown-row">
        {/* Days */}
        <div className="calorie-time-box">
          <span className="calorie-time-val">{toFa(days, 2)}</span>
          <span className="calorie-time-lbl">{t('Days')}</span>
        </div>

        <span className="calorie-time-sep">:</span>

        {/* Hours */}
        <div className="calorie-time-box">
          <span className="calorie-time-val">{toFa(hours, 2)}</span>
          <span className="calorie-time-lbl">{t('Hours')}</span>
        </div>

        <span className="calorie-time-sep">:</span>

        {/* Minutes */}
        <div className="calorie-time-box">
          <span className="calorie-time-val">{toFa(minutes, 2)}</span>
          <span className="calorie-time-lbl">{t('Minutes')}</span>
        </div>

        <span className="calorie-time-sep">:</span>

        {/* Seconds */}
        <div className="calorie-time-box">
          <span className="calorie-time-val">{toFa(seconds, 2)}</span>
          <span className="calorie-time-lbl">{t('Seconds')}</span>
        </div>
      </div>

      {/* Preview CTA Button */}
      <button className="calorie-modal-cta" onClick={handlePreviewClick}>
        <span>{t('View trial version of Calorie Counter')}</span>
        <Icon name="chevronLeft" />
      </button>
    </div>
  )
}
