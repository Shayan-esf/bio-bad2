import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getLang, baseLang, t } from '@shared/lib/i18n/i18n.js'

export default function PauseOverlay({ pausedAt, onResume, onFinish }) {
  const [elapsed, setElapsed] = useState(() => Math.max(0, Math.floor((Date.now() - (pausedAt || Date.now())) / 1000)))
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    const tick = () => {
      setElapsed(Math.max(0, Math.floor((Date.now() - (pausedAt || Date.now())) / 1000)))
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [pausedAt])

  const mins = Math.floor(elapsed / 60)
  const secs = elapsed % 60
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paused-workout-title"
    >
      <div className="my-auto w-full max-w-sm rounded-3xl bg-[var(--surface)] p-6 shadow-xl flex flex-col items-center text-center">
        <h2 id="paused-workout-title" className="text-xl font-bold mb-4">
          {isFa ? 'تمرین متوقف شد' : t('Workout Paused')}
        </h2>
        <div className="w-full py-4 px-6 rounded-2xl bg-[var(--surface-2)] mb-4 flex flex-col items-center">
          <span className="text-xs font-semibold muted mb-1">
            {isFa ? 'مدت زمان توقف' : 'Paused Duration'}
          </span>
          <span className="text-3xl font-bold tabular-nums" dir="ltr">
            {isFa ? toPersianDigits(timeFormatted) : timeFormatted}
          </span>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onResume}
          className="btn primary w-full min-h-11"
        >
          <Icon name="play" style={{ fontSize: 18 }} />
          <span>{isFa ? 'ادامه تمرین' : t('Resume workout')}</span>
        </button>

        {onFinish && (
          <button
            type="button"
            onClick={onFinish}
            className="btn ghost mt-2 min-h-11"
          >
            {isFa ? 'پایان تمرین' : t('Finish workout')}
          </button>
        )}
      </div>
    </div>
  )
}
