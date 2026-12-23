// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import ScienceNoteCard from './ScienceNoteCard.jsx'

const SAMPLE_ENTRY = {
  id: 'creatine_monohydrate',
  titleFa: 'کراتین مونوهیدرات (دوز و ایمنی)',
  evidenceLevel: 'strong',
  summaryFa: 'دوز روزانه ۳ تا ۵ گرم کراتین مونوهیدرات ذخایر عضلانی را اشباع می‌کند.',
  protocolFa: 'هر روز ۳ تا ۵ گرم همراه وعده یا بعد از تمرین با آب کافی مصرف کنید.',
  cautionFa: 'در افراد با سابقه بیماری کلیوی باید با نظر پزشک مصرف شود.',
  citation: 'Kreider et al. (2017) — ISSN Position Stand on Creatine',
}

describe('ScienceNoteCard', () => {
  let host = null
  let root = null

  afterEach(() => {
    if (root) {
      act(() => root.unmount())
      root = null
    }
    host?.remove()
    host = null
  })

  it('renders evidence badge, expands protocol/caution on click, and fires onAskAssistant', () => {
    const onAsk = vi.fn()
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)

    act(() => {
      root.render(<ScienceNoteCard entry={SAMPLE_ENTRY} onAskAssistant={onAsk} />)
    })

    expect(host.textContent).toContain('کراتین مونوهیدرات')
    expect(host.textContent).not.toContain('شواهد قوی')
    expect(host.textContent).not.toContain('نکتهٔ علمی مستند')
    expect(host.textContent).toContain('Kreider et al. (2017)')
    expect(host.querySelector('[data-testid="science-note-details"]')).toBeNull()

    const toggle = host.querySelector('[data-testid="science-note-toggle"]')
    expect(toggle).not.toBeNull()
    act(() => {
      toggle.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const details = host.querySelector('[data-testid="science-note-details"]')
    expect(details).not.toBeNull()
    expect(details.textContent).toContain('پروتکل عملی:')
    expect(details.textContent).toContain('نکتهٔ احتیاطی:')

    const askBtn = host.querySelector('[data-testid="science-note-ask"]')
    expect(askBtn).not.toBeNull()
    act(() => {
      askBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onAsk).toHaveBeenCalledWith(SAMPLE_ENTRY)
  })
})
