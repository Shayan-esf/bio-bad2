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

  const getNudgeText = () => {
    if (elapsed < 60) {
      return isFa
        ? 'یه نفس عمیق بکش؛ عضلاتت هنوز داغن و آماده ست بعدی!'
        : 'Take a breath; your muscles are still warm and primed!'
    }
    if (elapsed < 180) {
      return isFa
        ? 'اجازه نده بدنت سرد شه و پمپ عضلانی بخوابه. آماده‌ای؟'
        : 'Keep the pump going before your body cools down. Ready?'
    }
    return isFa
      ? 'استراحتت طولانی شد! تمرکزت رو برگردون و تمرین رو تموم کن.'
      : 'Pause is getting long! Regain focus and finish strong.'
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={isFa ? 'توقف تمرین' : 'Workout Paused'}
    >
      <div className="w-full max-w-sm rounded-3xl bg-slate-900/95 border border-amber-500/25 p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Pulsing Pause Badge */}
        <div className="relative mb-4 flex items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-amber-500/20 animate-ping opacity-60" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
            <Icon name="pause" style={{ fontSize: 28 }} />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white mb-1">
          {isFa ? 'تمرین متوقف شد' : t('Workout Paused')}
        </h3>

        <p className="text-xs text-slate-400 mb-5">
          {isFa ? 'زمان توقف در حال ثبت است' : 'Pause time is being recorded'}
        </p>

        {/* Stopwatch Display */}
        <div className="w-full py-4 px-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 mb-4 flex flex-col items-center">
          <span className="text-xs font-semibold text-amber-400/90 mb-1">
            {isFa ? 'مدت زمان توقف' : 'Paused Duration'}
          </span>
          <span className="text-4xl font-mono font-black tracking-wider text-white">
            {isFa ? toPersianDigits(timeFormatted) : timeFormatted}
          </span>
        </div>

        {/* Motivational Nudge Box */}
        <div className="w-full p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200/90 text-xs leading-relaxed mb-6">
          {getNudgeText()}
        </div>

        {/* Primary Action: Resume */}
        <button
          type="button"
          onClick={onResume}
          className="w-full py-3.5 px-6 rounded-2xl font-bold text-base text-slate-950 bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
        >
          <Icon name="play" style={{ fontSize: 18 }} />
          <span>{isFa ? 'ادامه تمرین' : t('Resume workout')}</span>
        </button>

        {/* Secondary: End workout if needed */}
        {onFinish && (
          <button
            type="button"
            onClick={onFinish}
            className="mt-3 text-xs text-slate-400 hover:text-slate-200 underline-offset-4 hover:underline py-1"
          >
            {isFa ? 'پایان تمرین' : t('Finish workout')}
          </button>
        )}
      </div>
    </div>
  )
}
