// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DietUTurnCard from './DietUTurnCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

function setNativeInput(input, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

describe('DietUTurnCard', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    if (root) {
      await act(async () => root.unmount())
    }
    host?.remove()
  })

  const sampleLogs = [
    {
      id: 'log_1',
      foodName: 'پیتزا پپرونی',
      caloriesPerUnit: 300,
      units: 2,
      totalCalories: 600,
      date: new Date().toISOString().split('T')[0],
      timeStr: '14:30',
      status: 'scheduled_8am',
    },
  ]

  it('renders header with title "دور برگردان" and accordion toggle', async () => {
    await act(async () => {
      root.render(<DietUTurnCard logs={[]} onAddLog={vi.fn()} onDeleteLog={vi.fn()} initialExpanded={false} />)
    })

    expect(host.textContent).toContain('دور برگردان')
    expect(host.textContent).toContain('وضعیت امروز')
  })

  it('shows explanation banner when expanded', async () => {
    await act(async () => {
      root.render(<DietUTurnCard logs={[]} onAddLog={vi.fn()} onDeleteLog={vi.fn()} initialExpanded={true} />)
    })

    expect(host.textContent).toContain('این ماژول چیست؟')
    expect(host.textContent).toContain('هر زمان که در مسیر تغذیه سالم تقلب کردید')
    expect(host.textContent).toContain('راس ساعت ۸ صبح')
  })

  it('displays today status metrics and empty state when no logs', async () => {
    await act(async () => {
      root.render(<DietUTurnCard logs={[]} onAddLog={vi.fn()} onDeleteLog={vi.fn()} initialExpanded={true} />)
    })

    expect(host.textContent).toContain('وضعیت امروز')
    expect(host.textContent).toContain('تعداد ثبت‌ها')
    expect(host.textContent).toContain('مجموع کالری')
    expect(host.textContent).toContain('هنوز چیزی ثبت نشده است.')
    expect(host.textContent).toContain('فعلاً پیشنهادی ثبت نشده است.')
  })

  it('renders logged items for today and allows deleting', async () => {
    const onDelete = vi.fn()
    await act(async () => {
      root.render(<DietUTurnCard logs={sampleLogs} onAddLog={vi.fn()} onDeleteLog={onDelete} initialExpanded={true} />)
    })

    expect(host.textContent).toContain('پیتزا پپرونی')
    expect(host.textContent).toContain('۶۰۰')

    const deleteBtn = host.querySelector('button[aria-label="حذف ثبت پیتزا پپرونی"]')
    expect(deleteBtn).not.toBeNull()
    await act(async () => {
      deleteBtn.click()
    })
    expect(onDelete).toHaveBeenCalledWith('log_1')
  })

  it('allows logging a new food item from manual mode', async () => {
    const onAdd = vi.fn()
    await act(async () => {
      root.render(<DietUTurnCard logs={[]} onAddLog={onAdd} onDeleteLog={vi.fn()} initialExpanded={true} />)
    })

    // Switch to manual mode
    const manualBtn = host.querySelector('[data-mode="manual"]')
    expect(manualBtn).not.toBeNull()
    await act(async () => {
      manualBtn.click()
    })

    const nameInput = host.querySelector('input[placeholder*="نام خوراکی"]')
    const calInput = host.querySelector('input[placeholder*="کالری هر واحد"]')

    await act(async () => {
      setNativeInput(nameInput, 'کیک شکلاتی')
      setNativeInput(calInput, '450')
    })

    const form = host.querySelector('form')
    expect(form).not.toBeNull()

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        foodName: 'کیک شکلاتی',
        caloriesPerUnit: 450,
        units: 1,
        totalCalories: 450,
        isManual: true,
      })
    )
  })
})
