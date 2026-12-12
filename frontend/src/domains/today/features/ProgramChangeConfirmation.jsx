import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getGuidedProgramCollection } from './guided-programs/guided-programs-data.js'
import './program-change.css'

export function trackedProgramTitle(state) {
  const current = state.trackedProgram
  if (current?.type === 'challenge') return state.challengeRuns?.find(run => run.runId === current.runId)?.challenge?.title || 'چالش فعلی'
  if (current?.type === 'guided') return getGuidedProgramCollection(current.collectionId)?.programs?.find(program => program.id === current.programId)?.title || 'تمرین فعلی'
  return 'برنامه فعلی'
}

export function useProgramChangeConfirmation() {
  const [request, setRequest] = useState(null)
  const pending = useRef(null)
  useEffect(() => () => pending.current?.(false), [])
  const confirm = options => new Promise(resolve => {
    pending.current?.(false)
    pending.current = resolve
    setRequest(options)
  })
  const settle = accepted => {
    pending.current?.(accepted)
    pending.current = null
    setRequest(null)
  }
  return { confirm, modal: request ? <ProgramChangeModal {...request} onClose={() => settle(false)} onConfirm={() => settle(true)} /> : null }
}

function ProgramChangeModal({ currentTitle, nextTitle, restart = false, onClose, onConfirm }) {
  const dialog = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    dialog.current.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; previous?.focus?.() }
  }, [])
  return createPortal(<dialog ref={dialog} className="program-change" dir="rtl" aria-labelledby="program-change-title" aria-describedby="program-change-description" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) { const rect = dialog.current.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose() } }}>
    <div className="program-change-content">
      <span className="program-change-badge">!<span> {restart ? 'شروع دوباره' : 'تغییر مسیر تمرین'}</span></span>
      <h2 id="program-change-title">{restart ? 'از اول شروع می‌کنی؟' : 'به برنامه‌ات فرصت بده'}</h2>
      <p id="program-change-description">{restart ? 'با شروع دوباره، پیشرفت این دوره از ابتدا ثبت می‌شود.' : 'ادامه‌دادن یک مسیر، فرصت بهتری برای دیدن نتیجه است. می‌خواهی برنامه فعلی را ادامه بدهی؟'}</p>
      <div className="program-change-widget" aria-label="پیش‌نمایش تغییر برنامه">
        <div><small>{restart ? 'دوره تکمیل‌شده' : 'مسیر فعلی'}</small><strong>{currentTitle}</strong><span className="program-change-track"><i /><i /><i /><i /><i /></span></div>
        <span className="program-change-arrow" aria-hidden="true">↓</span>
        <div className="program-change-next"><small>{restart ? 'شروع مجدد' : 'مسیر جدید'}</small><strong>{nextTitle}</strong><span>{restart ? 'دوباره از روز اول' : 'جایگزین برنامه فعلی می‌شود'}</span></div>
      </div>
      {!restart && <p className="program-change-note">پیشرفتت محفوظ می‌ماند؛ برنامه فعلی متوقف می‌شود و بعداً می‌توانی ادامه‌اش بدهی.</p>}
      <button autoFocus type="button" className="program-change-keep" onClick={onClose}>{restart ? 'حفظ پیشرفت فعلی' : 'ادامه برنامه فعلی'}</button>
      <button type="button" className="program-change-confirm" onClick={onConfirm}>{restart ? 'شروع دوباره از ابتدا' : 'تغییر برنامه و شروع مسیر جدید'}</button>
    </div>
  </dialog>, document.body)
}
