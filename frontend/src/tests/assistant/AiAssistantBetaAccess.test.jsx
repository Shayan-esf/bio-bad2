// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import AiAssistantView from '../../domains/assistant/components/AiAssistantView.jsx'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import AssistantHeader from '../../domains/assistant/components/AssistantHeader.jsx'
import AssistantWelcome from '../../domains/assistant/components/AssistantWelcome.jsx'
import { sendAssistantMessage, sendAssistantStreamMessage } from '../../domains/assistant/lib/assistant-api.js'
import { useStore } from '@store/core/useStore.js'

it('asks for confirmation before showing a catalogue swap for the live exercise', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const previous = useStore.getState().S
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    Response.json({ ok: true, betaMode: false, hasBetaAccess: true }))
  try {
    useStore.setState({ S: {
      ...previous,
      routines: [{ id: 'push', name: 'Push fixture', ex: [{ id: '0025' }] }],
      active: { id: 'active-fixture', cur: 1, entries: [{ id: '0308' }, { id: '0025', rid: 'push' }] },
    } })
    await act(async () => root.render(<MemoryRouter initialEntries={['/assistant']}><AiAssistantView /></MemoryRouter>))
    const shortcut = container.querySelector('button[aria-label="تعویض درجا"], button[aria-label="Quick exercise swap"]')
    expect(shortcut).toBeDefined()
    await act(async () => shortcut.click())
    expect(container.textContent).toContain('Push fixture')
    expect(container.textContent).not.toContain('BioPad exercise catalogue')
    expect(container.textContent).not.toContain('کتابخانهٔ حرکات BioPad')
    const confirmation = [...container.querySelectorAll('button')].find(button =>
      ['بله، جایگزین پیشنهاد بده', 'Yes, suggest a replacement'].includes(button.textContent))
    expect(confirmation).toBeDefined()
    await act(async () => confirmation.click())
    expect(container.textContent).toMatch(/کتابخانهٔ حرکات BioPad|BioPad exercise catalogue/)
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/chat'))).toBe(false)
  } finally {
    await act(async () => root.unmount())
    useStore.setState({ S: previous })
    container.remove()
    localStorage.removeItem('biopod_assistant_chats_v1')
    fetch.mockRestore()
  }
})

describe('AI Assistant Beta Mode UI Components', () => {
  let container, root

  beforeEach(async () => {
    await setLang('fa')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await setLang('en')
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
        sendAssistantMessage({ message: 'چطور تمرین را شروع کنم؟' })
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
          message: 'برای شروع تمرین چه پیشنهادی داری؟',
          onChunk: vi.fn()
        })
      ).rejects.toMatchObject({ betaRestricted: true })
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})

// These cases exercise server-accepted turns, which must never be posted again
// through the compatibility endpoint when the connection ends.
describe('assistant reply delivery', () => {
  function streamResponse(...parts) {
    const encoder = new TextEncoder()
    return new Response(new ReadableStream({
      start(controller) {
        for (const part of parts) controller.enqueue(encoder.encode(part))
        controller.close()
      },
    }), { headers: { 'content-type': 'text/event-stream; charset=utf-8' } })
  }

  it('delivers a complete answer even when the stream sends no text chunks', async () => {
    const onComplete = vi.fn()
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      streamResponse('data: {"type":"do', 'ne","reply":"یک پاسخ کوتاه","suggestions":["ادامه؟"]}\r\n\r\n'),
    )
    try {
      await expect(sendAssistantStreamMessage({ message: 'تمرین', onComplete }))
        .resolves.toMatchObject({ reply: 'یک پاسخ کوتاه', suggestions: ['ادامه؟'] })
      expect(onComplete).toHaveBeenCalledOnce()
      expect(fetch).toHaveBeenCalledOnce()
    } finally {
      fetch.mockRestore()
    }
  })

  it('keeps a partial reply distinct from a completed turn', async () => {
    const onChunk = vi.fn()
    const onComplete = vi.fn()
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      streamResponse('data: {"type":"chunk","text":"ابتدا"}\n\n'),
    )
    try {
      await expect(sendAssistantStreamMessage({ message: 'تمرین', onChunk, onComplete }))
        .rejects.toThrow('before completion')
      expect(onChunk).toHaveBeenCalledWith('ابتدا')
      expect(onComplete).not.toHaveBeenCalled()
      expect(fetch).toHaveBeenCalledOnce()
    } finally {
      fetch.mockRestore()
    }
  })

  it('renders an answer and retries a failed follow-up without duplicating the question', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const followUp = 'How long should I rest between workout sets?'
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
      if (url === '/api/assistant/status') return Response.json({ ok: true })
      if (fetch.mock.calls.filter(([path]) => path === '/api/assistant/chat-stream').length === 1) {
        return streamResponse(`data: ${JSON.stringify({
          type: 'done',
          reply: 'Start with a comfortable load.',
          suggestions: [followUp],
        })}\n\n`)
      }
      if (fetch.mock.calls.filter(([path]) => path === '/api/assistant/chat-stream').length === 2) {
        return streamResponse('data: {"type":"chunk","text":"Partial reply"}\n\n')
      }
      return streamResponse('data: {"type":"done","reply":"Rest for about a minute."}\n\n')
    })

    try {
      await act(async () => {
        root.render(<MemoryRouter initialEntries={['/assistant?q=How%20should%20I%20start%20strength%20training%3F']}>
          <AiAssistantView />
        </MemoryRouter>)
      })
      expect(container.textContent).toContain('Start with a comfortable load.')
      const suggestion = [...container.querySelectorAll('button')].find(button => button.textContent === followUp)
      expect(suggestion).toBeDefined()
      await act(async () => suggestion.click())
      expect(container.textContent).toContain('Partial reply')
      const retry = [...container.querySelectorAll('button')].find(button => /تلاش دوباره|Try again/.test(button.textContent))
      expect(retry).toBeDefined()
      await act(async () => retry.click())
      expect(container.textContent).toContain('Rest for about a minute.')
      expect(container.textContent.split(followUp)).toHaveLength(2)
      expect(container.textContent).not.toContain('Partial reply')
    } finally {
      await act(async () => root.unmount())
      container.remove()
      localStorage.removeItem('biopod_assistant_chats_v1')
      fetch.mockRestore()
    }
  })

  it('preserves the quota result without making another request', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ code: 'TIER_QUOTA_EXCEEDED' }), { status: 429 }),
    )
    try {
      await expect(sendAssistantStreamMessage({ message: 'تمرین' }))
        .rejects.toMatchObject({ status: 429, code: 'TIER_QUOTA_EXCEEDED' })
      await expect(sendAssistantMessage({ message: 'تمرین' }))
        .rejects.toMatchObject({ status: 429, code: 'TIER_QUOTA_EXCEEDED' })
      expect(fetch).toHaveBeenCalledTimes(2)
    } finally {
      fetch.mockRestore()
    }
  })
})
