// @vitest-environment happy-dom
import React, { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
import { PersianBirthDatePicker } from './fields.jsx'

let root
let container

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
})

it('uses accessible controls and clamps the day when changing month', () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  function Form() {
    const [date, setDate] = useState('1402/06/31')
    return <><PersianBirthDatePicker value={date} onChange={setDate} /><output>{date}</output></>
  }
  act(() => root.render(<Form />))
  const month = [...container.querySelectorAll('button')].find(button => button.getAttribute('aria-label')?.startsWith('ماه تولد'))
  act(() => month.click())
  expect(document.querySelector('[role="dialog"]').getAttribute('aria-label')).toBe('انتخاب ماه تولد')
  const mehr = [...document.querySelectorAll('[role="dialog"] button')].find(button => button.textContent === 'مهر')
  act(() => mehr.click())
  expect(container.querySelector('output').textContent).toBe('1402/07/30')
  const day = [...container.querySelectorAll('button')].find(button => button.getAttribute('aria-label')?.startsWith('روز تولد'))
  act(() => day.click())
  expect(document.querySelectorAll('[role="dialog"] button[aria-pressed]')).toHaveLength(30)
})
