// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiUserAccessRoutingCard from './AiUserAccessRoutingCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiUserAccessRoutingCard component', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  const mockPlanTiers = [
    { id: 'basic', titleFa: 'پایه (رایگان)', badgeFa: 'رایگان' },
    { id: 'plus', titleFa: 'پلاس (پولی)', badgeFa: 'پیشنهادی' },
    { id: 'premium', titleFa: 'پریمیوم (VIP)', badgeFa: 'ویژه' },
  ]

  const mockUserAccessRules = {
    tierProviders: {
      basic: 'gemini',
      plus: 'thk',
      premium: 'gonka',
    },
    specialUsers: [
      {
        userId: 'shayan',
        provider: 'gonka',
        dailyMessageCap: 500,
        maxTokens: 4096,
        model: 'deepseek-ai/DeepSeek-V4-Flash-0731',
        note: 'دسترسی اختصاصی توسعه‌دهنده به API گون‌کا',
      },
    ],
  }

  it('renders subscription tier provider mappings and special users list', async () => {
    const onUpdateTierProvider = vi.fn()
    const onAddSpecialUser = vi.fn()
    const onRemoveSpecialUser = vi.fn()
    const onUpdateSpecialUser = vi.fn()

    await act(async () => {
      root.render(
        <AiUserAccessRoutingCard
          planTiers={mockPlanTiers}
          userAccessRules={mockUserAccessRules}
          updateTierProvider={onUpdateTierProvider}
          addSpecialUser={onAddSpecialUser}
          removeSpecialUser={onRemoveSpecialUser}
          updateSpecialUser={onUpdateSpecialUser}
        />
      )
    })

    expect(host.textContent).toContain('مسیریابی هوشمند و تفکیک ارائه‌دهنده')
    expect(host.textContent).toContain('پایه (رایگان)')
    expect(host.textContent).toContain('پلاس (پولی)')
    expect(host.textContent).toContain('پریمیوم (VIP)')
    expect(host.textContent).toContain('shayan')
    expect(host.textContent).toContain('۵۰۰')
  })

  it('allows changing provider mapping for a subscription tier', async () => {
    const onUpdateTierProvider = vi.fn()

    await act(async () => {
      root.render(
        <AiUserAccessRoutingCard
          planTiers={mockPlanTiers}
          userAccessRules={mockUserAccessRules}
          updateTierProvider={onUpdateTierProvider}
          addSpecialUser={vi.fn()}
          removeSpecialUser={vi.fn()}
          updateSpecialUser={vi.fn()}
        />
      )
    })

    const selectElements = host.querySelectorAll('select[data-testid^="tier-provider-"]')
    expect(selectElements.length).toBeGreaterThanOrEqual(3)

    // Change basic tier provider
    const basicSelect = host.querySelector('select[data-testid="tier-provider-basic"]')
    expect(basicSelect).not.toBeNull()

    await act(async () => {
      basicSelect.value = 'gonka'
      basicSelect.dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(onUpdateTierProvider).toHaveBeenCalledWith('basic', 'gonka')
  })

  it('allows adding a new special user with custom cap and provider', async () => {
    const onAddSpecialUser = vi.fn()

    await act(async () => {
      root.render(
        <AiUserAccessRoutingCard
          planTiers={mockPlanTiers}
          userAccessRules={mockUserAccessRules}
          updateTierProvider={vi.fn()}
          addSpecialUser={onAddSpecialUser}
          removeSpecialUser={vi.fn()}
          updateSpecialUser={vi.fn()}
        />
      )
    })

    const toggleBtn = host.querySelector('button[data-testid="btn-toggle-add-form"]')
    expect(toggleBtn).not.toBeNull()

    await act(async () => {
      toggleBtn.click()
    })

    const userInput = host.querySelector('input[data-testid="new-special-user-id"]')
    const capInput = host.querySelector('input[data-testid="new-special-user-cap"]')
    const addBtn = host.querySelector('button[data-testid="btn-add-special-user"]')

    expect(userInput).not.toBeNull()
    expect(addBtn).not.toBeNull()

    await act(async () => {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeSetter.call(userInput, 'vip_coach_reza')
      userInput.dispatchEvent(new Event('input', { bubbles: true }))
      userInput.dispatchEvent(new Event('change', { bubbles: true }))

      if (capInput) {
        nativeSetter.call(capInput, '300')
        capInput.dispatchEvent(new Event('input', { bubbles: true }))
        capInput.dispatchEvent(new Event('change', { bubbles: true }))
      }
    })

    await act(async () => {
      addBtn.click()
    })

    expect(onAddSpecialUser).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'vip_coach_reza',
      })
    )
  })

  it('allows removing an existing special user', async () => {
    const onRemoveSpecialUser = vi.fn()

    await act(async () => {
      root.render(
        <AiUserAccessRoutingCard
          planTiers={mockPlanTiers}
          userAccessRules={mockUserAccessRules}
          updateTierProvider={vi.fn()}
          addSpecialUser={vi.fn()}
          removeSpecialUser={onRemoveSpecialUser}
          updateSpecialUser={vi.fn()}
        />
      )
    })

    const deleteBtn = host.querySelector('button[data-testid="btn-remove-user-shayan"]')
    expect(deleteBtn).not.toBeNull()

    await act(async () => {
      deleteBtn.click()
    })

    expect(onRemoveSpecialUser).toHaveBeenCalledWith('shayan')
  })

  it('renders beta mode status banner and triggers updateBetaMode on click', async () => {
    const onUpdateBetaMode = vi.fn()
    const rulesWithBeta = {
      ...mockUserAccessRules,
      betaMode: true,
    }

    await act(async () => {
      root.render(
        <AiUserAccessRoutingCard
          planTiers={mockPlanTiers}
          userAccessRules={rulesWithBeta}
          updateTierProvider={vi.fn()}
          addSpecialUser={vi.fn()}
          removeSpecialUser={vi.fn()}
          updateSpecialUser={vi.fn()}
          updateBetaMode={onUpdateBetaMode}
        />
      )
    })

    const betaToggleBtn = host.querySelector('button[data-testid="btn-toggle-beta-mode"]')
    expect(betaToggleBtn).not.toBeNull()
    expect(host.textContent).toContain('حالت بتا')
    expect(host.textContent).toContain('دسترسی عمومی محدود')

    await act(async () => {
      betaToggleBtn.click()
    })

    expect(onUpdateBetaMode).toHaveBeenCalledWith(false)
  })
})
