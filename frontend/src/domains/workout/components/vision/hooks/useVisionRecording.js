import { useEffect, useRef, useState } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import { recordStream, videoType } from '../lib/vision-media.js'

export function useVisionRecording({ videoRef, active, ready, pose, mirrored, targets, side, overlaySide, title, index, addClip }) {
  const session = useRef(null)
  const [armed, setArmed] = useState(false)
  const [seconds, setSeconds] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(0)
  const [supported] = useState(() => Boolean(videoType()))
  const [reduced] = useState(() => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const pulseAt = useRef(-Infinity)
  const pulse = reduced ? 0 : Math.max(0, 1 - (performance.now() - pulseAt.current) / 420)

  function stop(summary, continueRecording = false) {
    setArmed(continueRecording)
    setSeconds(null)
    const current = session.current
    if (!current) return
    session.current = null
    current.summary = summary
    if (summary) setSaving(count => count + 1)
    current.duration = performance.now() - current.start
    current.recorder.stop()
  }

  useEffect(() => () => {
    session.current?.recorder.stop()
    session.current = null
  }, [])

  useEffect(() => {
    if (!armed || !active || !ready || session.current) return
    const stream = videoRef?.current?.srcObject
    if (!stream?.active || document.hidden) return
    try {
      const recorder = recordStream(stream)
      const current = { recorder, start: performance.now(), samples: [] }
      session.current = current
      setSeconds(0)
      function failed() {
        if (session.current === current) stop()
        setError(t('Recording stopped. Continue counting.'))
      }
      recorder.result.then(blob => {
        if (current.summary) {
          addClip({ blob, title, index, side, mirrored, ...targets, summary: current.summary,
            samples: current.samples, duration: current.duration, reduced })
        } else if (session.current === current) failed()
      }, failed).finally(() => {
        if (current.summary) setSaving(count => count - 1)
      })
    } catch {
      stop()
      setError(t('Recording could not start on this device.'))
    }
  }, [active, ready, armed, videoRef, mirrored, title, index, side, targets, addClip, reduced])

  useEffect(() => {
    const current = session.current
    if (!current) return
    const interval = setInterval(() => {
      const elapsed = Math.floor((performance.now() - current.start) / 1000)
      setSeconds(elapsed)
    }, 500)
    const hide = () => {
      if (document.hidden && session.current === current) {
        stop()
        setError(t('Recording was cancelled when leaving the page.'))
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [armed, ready, active, side])

  useEffect(() => {
    const current = session.current
    if (!current) return
    const time = performance.now() - current.start
    const { poseVisible, patternMismatch, landmarks, romPct } = pose
    current.samples.push({ time, poseVisible, patternMismatch, landmarks, romPct, pulse, overlaySide })
  }, [pose, pulse, overlaySide])

  return {
    supported, armed, seconds, error, pulse, stop, saving,
    onRep() { pulseAt.current = performance.now() },
    toggle() {
      setError('')
      if (armed) stop()
      else setArmed(true)
    },
  }
}
