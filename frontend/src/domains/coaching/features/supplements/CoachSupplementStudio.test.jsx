// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachSupplementStudio from './CoachSupplementStudio.jsx'
import { SUPPLEMENT_STACKS } from '@domains/nutrition/lib/supplements/supplement-catalog.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const coachStack = {
  id: 'cbank_sup_1',
  kind: 'supplement',
  title: 'استک مکمل سهراب',
  subtitle: 'پروتکل ۲ مکملی',
  payload: {
    supplements: [
      { name: 'کراتین مونوهیدرات', dosage: '۵ گرم', timing: 'بعد از تمرین', method: 'با آب' },
      { name: 'پروتئین وی', dosage: '۳۰ گرم', timing: 'بعد از تمرین', method: 'شیکر' },
    ],
  },
}

let host, root, onChangeSupplements, onSaveStackToBank

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  onChangeSupplements = vi.fn()
  onSaveStackToBank = vi.fn()
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

function render(props = {}) {
  act(() =>
    root.render(
      <CoachSupplementStudio
        supplements={[]}
        onChangeSupplements={onChangeSupplements}
        traineeName="سهراب مرادی"
        bankStacks={[coachStack]}
        onSaveStackToBank={onSaveStackToBank}
        toast={vi.fn()}
        {...props}
      />
    )
  )
}

const chipByText = text =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('CoachSupplementStudio bank rail', () => {
  it('rides the one-click rail next to the biopad stacks', () => {
    render()

    expect(chipByText('استک مکمل سهراب')).toBeDefined()
    expect(chipByText(SUPPLEMENT_STACKS[0].name)).toBeDefined()
  })

  it('fills the protocol from the coach own stack', () => {
    render()

    act(() => chipByText('استک مکمل سهراب').click())

    const next = onChangeSupplements.mock.calls[0][0]
    expect(next).toHaveLength(2)
    expect(next[0]).toMatchObject({ name: 'کراتین مونوهیدرات', dosage: '۵ گرم' })
    expect(next[0].notes).toContain('استک مکمل سهراب')
  })

  it('hides the save door until a protocol exists', () => {
    render()
    expect(chipByText('ذخیره در بانک مکمل')).toBeUndefined()

    render({ supplements: [{ name: 'کراتین', dosage: '۵ گرم' }] })
    act(() => chipByText('ذخیره در بانک مکمل').click())

    expect(onSaveStackToBank).toHaveBeenCalled()
  })
})
