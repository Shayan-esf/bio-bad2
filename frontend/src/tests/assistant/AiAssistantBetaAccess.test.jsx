// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AssistantHeader from '../../domains/assistant/components/AssistantHeader.jsx'
import AssistantWelcome from '../../domains/assistant/components/AssistantWelcome.jsx'
import { sendAssistantMessage, sendAssistantStreamMessage } from '../../domains/assistant/lib/assistant-api.js'

describe('AI Assistant Beta Mode UI Components', () => {
  let container, root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  it('AssistantHeader renders beta badge when betaMode is true', async () => {
    await act(async () => {
      root.render(
        <AssistantHeader
          isFa={true}
          formatDigits={val => val}
          chatSessions={[]}
          messages={[]}
          startNewChat={vi.fn()}
          setIsSelectionMode={vi.fn()}
          setSelectedSessionIds={vi.fn()}
          setShowHistorySheet={vi.fn()}
          isAdmin={false}
          betaMode={true}
          modelDropdownRef={{ current: null }}
          showModelDropdown={false}
          setShowModelDropdown={vi.fn()}
          activeModel={{ displayName: 'Gemini' }}
          handleSelectModel={vi.fn()}
        />
      )
    })

    expect(container.textContent).toContain('بتا')
  })

  it('AssistantWelcome renders beta restriction banner when isBetaRestricted is true and triggers modal', async () => {
    const setShowBetaNoticeModal = vi.fn()

    await act(async () => {
      root.render(
        <AssistantWelcome
          isFa={true}
          isLiveWorkout={false}
          liveWorkoutShortcuts={[]}
          primaryShortcuts={[]}
          handleSend={vi.fn()}
          setShowLibrarySheet={vi.fn()}
          totalSpecialistPromptsCount={5}
          formatDigits={val => val}
          inputText=""
          handleTextareaChange={vi.fn()}
          resetTextareaHeight={vi.fn()}
          inputRef={{ current: null }}
          isLoading={false}
          setShowComingSoonModal={vi.fn()}
          isBetaRestricted={true}
          setShowBetaNoticeModal={setShowBetaNoticeModal}
        />
      )
    })

    expect(container.textContent).toContain('دستیار در فاز آزمایشی خصوصی (بتا) است')
    const detailsBtn = container.querySelector('button')
    expect(detailsBtn).not.toBeNull()

    await act(async () => {
      detailsBtn.click()
    })

    expect(setShowBetaNoticeModal).toHaveBeenCalledWith(true)
  })

  it('AssistantWelcome does not render beta restriction banner when isBetaRestricted is false', async () => {
    await act(async () => {
      root.render(
        <AssistantWelcome
          isFa={true}
          isLiveWorkout={false}
          liveWorkoutShortcuts={[]}
          primaryShortcuts={[]}
          handleSend={vi.fn()}
          setShowLibrarySheet={vi.fn()}
          totalSpecialistPromptsCount={5}
          formatDigits={val => val}
          inputText=""
          handleTextareaChange={vi.fn()}
          resetTextareaHeight={vi.fn()}
          inputRef={{ current: null }}
          isLoading={false}
          setShowComingSoonModal={vi.fn()}
          isBetaRestricted={false}
          setShowBetaNoticeModal={vi.fn()}
        />
      )
    })

    expect(container.textContent).not.toContain('دستیار در فاز آزمایشی خصوصی (بتا) است')
  })

  it('sendAssistantMessage rethrows error with betaRestricted flag and does not swallow it via fallback', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({
        ok: false,
        betaRestricted: true,
        error: 'دسترسی محدود به بتا'
      })
    })

    try {
      await expect(
        sendAssistantMessage({ message: 'سلام' })
      ).rejects.toMatchObject({ betaRestricted: true })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('sendAssistantStreamMessage rethrows error with betaRestricted flag and does not fallback to standard chat', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({
        ok: false,
        betaRestricted: true,
        error: 'دسترسی محدود به بتا'
      })
    })

    try {
      await expect(
        sendAssistantStreamMessage({
          message: 'برنامه بده',
          onChunk: vi.fn()
        })
      ).rejects.toMatchObject({ betaRestricted: true })
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
