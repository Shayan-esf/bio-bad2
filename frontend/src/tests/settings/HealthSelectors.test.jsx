// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import HealthConditionsSelector from '@domains/settings/components/profile-edit/HealthConditionsSelector.jsx'
import MedicationsSelector from '@domains/settings/components/profile-edit/MedicationsSelector.jsx'

describe('HealthConditionsSelector', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => { root.unmount() })
    container.remove()
  })

  it('renders none option at top and collapses remaining options when none is selected', () => {
    const onChange = vi.fn()
    act(() => {
      root.render(
        <HealthConditionsSelector
          selected={['none']}
          onChange={onChange}
          otherText=""
          onOtherTextChange={() => {}}
        />
      )
    })

    const text = container.textContent
    expect(text).toContain('هیچکدام')
    // Diabetes should be collapsed / not visible when none is selected
    expect(text).not.toContain('دیابت / قند خون بالا')
  })

  it('shows all options when none is not selected', () => {
    act(() => {
      root.render(
        <HealthConditionsSelector
          selected={[]}
          onChange={() => {}}
          otherText=""
          onOtherTextChange={() => {}}
        />
      )
    })

    const text = container.textContent
    expect(text).toContain('هیچکدام')
    expect(text).toContain('دیابت / قند خون بالا')
    expect(text).toContain('پرفشاری خون')
    expect(text).toContain('مورد دیگر')
  })

  it('reveals other input when other is selected', () => {
    act(() => {
      root.render(
        <HealthConditionsSelector
          selected={['other']}
          onChange={() => {}}
          otherText="میگرن"
          onOtherTextChange={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('لطفا نام بیماری را بنویسید:')
    const input = container.querySelector('input[type="text"]')
    expect(input).not.toBeNull()
    expect(input.value).toBe('میگرن')
  })
})

describe('MedicationsSelector', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => { root.unmount() })
    container.remove()
  })

  it('collapses list when none is selected', () => {
    act(() => {
      root.render(
        <MedicationsSelector
          selected={['none']}
          onChange={() => {}}
          otherText=""
          onOtherTextChange={() => {}}
        />
      )
    })

    const text = container.textContent
    expect(text).toContain('دارویی مصرف نمی‌کنم')
    expect(text).not.toContain('تیرزپاتاید')
  })

  it('shows other input when other medication is selected', () => {
    act(() => {
      root.render(
        <MedicationsSelector
          selected={['other']}
          onChange={() => {}}
          otherText="آلپرازولام"
          onOtherTextChange={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('لطفا نام دارو را بنویسید:')
    const input = container.querySelector('input[type="text"]')
    expect(input).not.toBeNull()
    expect(input.value).toBe('آلپرازولام')
  })
})
