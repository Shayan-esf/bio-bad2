// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiGuardrailsCard from './AiGuardrailsCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiGuardrailsCard', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders guardrail switches and keywords', async () => {
    const guardrails = {
      medicalDisclaimer: true,
      antiDopingFilter: true,
      contextTurnsLimit: 12,
      rateLimitPerMinute: 30,
      prohibitedKeywords: ['ناندرولون', 'استروئید'],
    }

    await act(async () => {
      root.render(
        <AiGuardrailsCard
          guardrails={guardrails}
          onUpdateGuardrails={vi.fn()}
          onAddKeyword={vi.fn()}
          onRemoveKeyword={vi.fn()}
        />
      )
    })

    expect(host.textContent).toContain('سیاست‌های ایمنی، گاردریل‌ها و فیلتر ضددوپینگ')
    expect(host.textContent).toContain('سلب مسئولیت پزشکی خودکار')
    expect(host.textContent).toContain('ناندرولون')
    expect(host.textContent).toContain('استروئید')
  })

  it('handles toggle changes and keyword additions', async () => {
    const onUpdate = vi.fn()
    const onAdd = vi.fn()
    const onRemove = vi.fn()

    const guardrails = {
      medicalDisclaimer: true,
      antiDopingFilter: true,
      contextTurnsLimit: 10,
      rateLimitPerMinute: 30,
      prohibitedKeywords: ['ناندرولون'],
    }

    await act(async () => {
      root.render(
        <AiGuardrailsCard
          guardrails={guardrails}
          onUpdateGuardrails={onUpdate}
          onAddKeyword={onAdd}
          onRemoveKeyword={onRemove}
        />
      )
    })

    const medicalCheckbox = host.querySelector('input[data-testid="toggle-medical-disclaimer"]')
    expect(medicalCheckbox).toBeTruthy()
    await act(async () => {
      medicalCheckbox.click()
    })
    expect(onUpdate).toHaveBeenCalledWith('medicalDisclaimer', false)

    const removeBtn = host.querySelector('button[data-testid="remove-keyword-ناندرولون"]')
    expect(removeBtn).toBeTruthy()
    await act(async () => {
      removeBtn.click()
    })
    expect(onRemove).toHaveBeenCalledWith('ناندرولون')
  })
})
