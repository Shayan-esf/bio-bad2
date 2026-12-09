import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

const START_SECONDS = 4

export default function WorkoutStartCountdown({ routineName, onCancel, onComplete }) {
  const dialog = useRef(null)
  const complete = useRef(onComplete)
  const settled = useRef(false)
  const [seconds, setSeconds] = useState(START_SECONDS)
  const reducedMotion = useReducedMotion()
  const isFa = baseLang(getLang()) === 'fa'

  const resolve = useCallback(callback => {
    if (settled.current) return
    settled.current = true
    callback()
  }, [])
  const start = useCallback(() => resolve(() => complete.current()), [resolve])
  const cancel = () => resolve(onCancel)

  useEffect(() => {
    complete.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const node = dialog.current
    node.showModal()
    const ticks = Array.from({ length: START_SECONDS - 1 }, (_, index) =>
      window.setTimeout(() => setSeconds(START_SECONDS - index - 1), (index + 1) * 1000)
    )
    const finish = window.setTimeout(start, START_SECONDS * 1000)
    return () => {
      ticks.forEach(tick => window.clearTimeout(tick))
      window.clearTimeout(finish)
      node.close()
    }
  }, [start])

  return (
    <dialog
      ref={dialog}
      dir={isFa ? 'rtl' : 'ltr'}
      aria-labelledby="workout-countdown-title"
      onCancel={event => {
        event.preventDefault()
        cancel()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-[#071226] bg-[radial-gradient(ellipse_at_50%_42%,#143568_0%,#0b1c3a_42%,#071226_78%)] p-0 text-white"
    >
      <div className="mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center gap-7 px-6 py-[max(1.5rem,env(safe-area-inset-top),env(safe-area-inset-bottom))] text-center">
        <div className="w-full min-w-0">
          <div className="mx-auto mb-4 grid size-11 place-items-center rounded-2xl bg-blue-400/15 text-xl text-blue-200" aria-hidden="true">
            <Icon name="dumbbell" />
          </div>
          <h2 id="workout-countdown-title" className="m-0 text-2xl font-black text-white">
            {isFa ? 'آمادهٔ شروع تمرین شو' : 'Get ready to train'}
          </h2>
          {routineName && <p className="mt-2 mb-0 line-clamp-2 text-sm text-blue-100/85">{routineName}</p>}
        </div>

        <motion.div
          initial={{ '--countdown-arc': '1turn' }}
          animate={{ '--countdown-arc': reducedMotion ? `${seconds / START_SECONDS}turn` : '0turn' }}
          transition={{ duration: reducedMotion ? 0 : START_SECONDS, ease: 'linear' }}
          className="grid size-44 place-items-center rounded-full bg-[conic-gradient(#93c5fd_0turn,#3b82f6_var(--countdown-arc),#ffffff1a_var(--countdown-arc),#ffffff1a_1turn)] p-1.5 shadow-[0_0_48px_#2563eb50] sm:size-52"
        >
          <div role="timer" className="grid size-full place-items-center rounded-full bg-[#10264a] text-8xl leading-none font-black tabular-nums text-white">
            <motion.span
              key={seconds}
              initial={reducedMotion ? false : { opacity: 0.55, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              {seconds.toLocaleString(isFa ? 'fa-IR' : 'en')}
            </motion.span>
          </div>
        </motion.div>

        <div className="grid w-full gap-2">
          <button type="button" onClick={start} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-500 active:bg-blue-700">
            <Icon name="play" aria-hidden="true" />
            {isFa ? 'همین حالا شروع کن' : 'Start now'}
          </button>
          <button type="button" onClick={cancel} className="min-h-11 rounded-xl px-5 text-sm font-semibold text-blue-100 hover:bg-white/10">
            {isFa ? 'لغو شروع' : t('Cancel')}
          </button>
        </div>
      </div>
    </dialog>
  )
}
