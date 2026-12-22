import { isValidElement, useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import './workout-choice-sheet.css'

export default function WorkoutChoiceSheet({ title, subtitle, icon, tone, close, toolbar, children }) {
  const titleId = useId()
  const titleRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    const heading = titleRef.current
    if (document.activeElement !== heading) previousFocus.current = document.activeElement
    heading?.focus({ preventScroll: true })
    return () => {
      const previous = previousFocus.current
      requestAnimationFrame(() => {
        if (document.activeElement === document.body && previous?.isConnected) {
          previous.focus({ preventScroll: true })
        }
      })
    }
  }, [])

  const keepFocusInside = event => {
    if (event.key !== 'Tab') return
    const controls = event.currentTarget.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')
    const first = controls[0]
    const last = controls[controls.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === titleRef.current)) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <section className="workout-choice" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={keepFocusInside}>
      <header className="workout-choice__header">
        {isValidElement(icon) ? icon : <CardIcon name={icon} tone={tone} size="lg" aria-hidden="true" />}
        <div className="min-w-0 grow">
          {subtitle && <p className="workout-choice__subtitle">{subtitle}</p>}
          <h3 id={titleId} ref={titleRef} tabIndex={-1}>{title}</h3>
        </div>
        <button type="button" className="workout-choice__icon-button" onClick={close} aria-label={t("Close")}>
          <Icon name="x" />
        </button>
      </header>
      {toolbar}
      <div className="workout-choice__body">{children}</div>
    </section>
  )
}
