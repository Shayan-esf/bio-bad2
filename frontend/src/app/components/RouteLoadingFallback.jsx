import { useEffect, useId, useState } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import './route-loading.css'

/**
 * Lightweight, branded BioPod Suspense fallback shown while a lazy route chunk loads.
 * Waits 150ms before revealing the branded stage so cached/fast transitions never flash
 * a loading screen, while genuinely slow loads immediately show the top progress bar.
 */
export default function RouteLoadingFallback() {
  const gradientId = useId()
  const [showStage, setShowStage] = useState(false)
  const label = t('Loading...') || 'در حال بارگذاری…'
  const ringRadius = 50
  const ringCircumference = 2 * Math.PI * ringRadius

  useEffect(() => {
    const timer = window.setTimeout(() => setShowStage(true), 150)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div
      className="narrow route-loading"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="route-loading-bar" aria-hidden="true" />

      {showStage && (
        <>
          <div className="route-loading-stage" aria-hidden="true">
            <div className="route-loading-glow" />

            {/* Orbital gradient activity ring */}
            <svg
              width="108"
              height="108"
              viewBox="0 0 108 108"
              className="route-loading-ring"
            >
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#155DFC" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#6796FE" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#6796FE" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle
                cx="54"
                cy="54"
                r={ringRadius}
                fill="none"
                stroke="rgba(21, 93, 252, 0.12)"
                strokeWidth="2"
              />
              <circle
                cx="54"
                cy="54"
                r={ringRadius}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={`${ringCircumference * 0.34} ${ringCircumference}`}
              />
            </svg>

            {/* Official BioPod vector mark */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="26.5 26.5 147 147"
              width="66"
              height="66"
              className="route-loading-logo"
            >
              <path
                d="M147.93,57.59 A64,64 0 1 1 90.65,36.69"
                fill="none"
                stroke="#155DFC"
                strokeWidth="19"
                strokeLinecap="round"
              />
              <path
                d="M133.98,101.19 A34,34 0 0 1 66.02,101.19"
                fill="none"
                stroke="#6796FE"
                strokeWidth="17"
                strokeLinecap="round"
                className="route-loading-smile"
              />
              <circle
                cx="121.89"
                cy="39.86"
                r="11"
                fill="#155DFC"
                className="route-loading-dot"
              />
            </svg>
          </div>

          <div className="route-loading-copy">
            <div className="route-loading-brand">
              <span>بیوپاد</span>
              <span className="route-loading-brand-en">BioPod</span>
            </div>
            <p className="route-loading-text">{label}</p>
          </div>
        </>
      )}
    </div>
  )
}
