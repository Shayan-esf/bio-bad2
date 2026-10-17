// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  COOLDOWN_MS,
  FAILURE_THRESHOLD,
  ROUTER_MODEL_ID,
  buildChatCompletionsUrl,
  buildFallbackUrl,
  classifyIntent,
  createRouteHealth,
  getRouterStatus,
  isProxyBenched,
  lockModelId,
  parseRouterReply,
  planRoute,
  profileForIntent,
  recordFailure,
  recordSuccess,
  resetRouterHealth,
  resetRouterOverrides,
  routeAssistantMessage,
  setRouterBaseUrl
} from './assistant-router.js'

describe('lockModelId — the router serves Gemini 3.8 Flash Low and nothing else', () => {
  it('coerces every foreign model id onto the locked model', () => {
    for (const id of ['deepseek-chat', 'deepseek-reasoner', 'meta-llama/llama-3.3-70b-instruct', 'openai/gpt-4o-mini', 'biopod-local-deterministic']) {
      expect(lockModelId(id)).toBe(ROUTER_MODEL_ID)
    }
  })

  it('is idempotent for the locked model, "auto" and empty input', () => {
    expect(lockModelId(ROUTER_MODEL_ID)).toBe(ROUTER_MODEL_ID)
    expect(lockModelId('auto')).toBe(ROUTER_MODEL_ID)
    expect(lockModelId(null)).toBe(ROUTER_MODEL_ID)
  })

  it('never returns a TokenHarbor or local model, whatever the casing', () => {
    expect(lockModelId('  DeepSeek-Chat ')).toBe(ROUTER_MODEL_ID)
    expect(lockModelId('AUTO')).toBe(ROUTER_MODEL_ID)
  })
})

describe('buildChatCompletionsUrl', () => {
  it('appends /v1/chat/completions when the base has no /v1', () => {
    expect(buildChatCompletionsUrl('http://127.0.0.1:30128')).toBe('http://127.0.0.1:30128/v1/chat/completions')
  })

  it('does not double the /v1 suffix and trims trailing slashes', () => {
    expect(buildChatCompletionsUrl('http://127.0.0.1:30128/v1')).toBe('http://127.0.0.1:30128/v1/chat/completions')
    expect(buildChatCompletionsUrl('http://127.0.0.1:30128/v1///')).toBe('http://127.0.0.1:30128/v1/chat/completions')
  })

  it('falls back to the default proxy when the base url is blank', () => {
    expect(buildChatCompletionsUrl('')).toContain('/v1/chat/completions')
  })
})

describe('buildFallbackUrl', () => {
  it('swaps 127.0.0.1 for localhost and back (IPv4/IPv6 loopback)', () => {
    expect(buildFallbackUrl('http://127.0.0.1:30128/v1/chat/completions')).toBe('http://localhost:30128/v1/chat/completions')
    expect(buildFallbackUrl('http://localhost:30128/v1/chat/completions')).toBe('http://127.0.0.1:30128/v1/chat/completions')
  })

  it('has no alias for a non-loopback host', () => {
    expect(buildFallbackUrl('https://tokenharbor.ai/v1/chat/completions')).toBeNull()
  })
})

describe('classifyIntent — same model, different latency knobs', () => {
  it('marks pain and injury reports as fast, never deep', () => {
    expect(classifyIntent('زانوم درد میکنه')).toEqual({ id: 'emergency', latency: 'fast' })
  })

  it('marks mid-set live questions as fast', () => {
    expect(classifyIntent('الان چند کیلو بزنم؟').latency).toBe('fast')
  })

  it('groups recovery and programming questions as balanced', () => {
    expect(classifyIntent('خواب دیشب چقدر بوده').id).toBe('recovery')
    expect(classifyIntent('برنامه هفته بعد رو بنویس').id).toBe('programming')
  })

  it('defaults to general/balanced for anything unknown', () => {
    expect(classifyIntent('')).toEqual({ id: 'general', latency: 'balanced' })
  })

  it('always gives a known latency profile', () => {
    expect(profileForIntent(classifyIntent('درد زانو').latency).timeoutMs).toBeLessThan(profileForIntent('balanced').timeoutMs)
    expect(profileForIntent('nonsense')).toEqual(profileForIntent('balanced'))
  })
})

describe('planRoute — server first, proxy second, offline always last', () => {
  it('walks the full ladder by default', () => {
    expect(planRoute({})).toEqual(['server', 'proxy', 'offline'])
  })

  it('skips every network tier when the caller asks for offline', () => {
    expect(planRoute({ offlineOnly: true })).toEqual(['offline'])
  })

  it('drops the proxy tier while it is benched but keeps the backend', () => {
    expect(planRoute({ proxyDown: true })).toEqual(['server', 'offline'])
  })
})

describe('circuit breaker', () => {
  let health
  beforeEach(() => { health = createRouteHealth() })

  it('stays open below the failure threshold', () => {
    recordFailure(health, 'proxy', 'boom')
    expect(health.consecutiveFailures).toBe(1)
    expect(isProxyBenched(health)).toBe(false)
  })

  it('benches the proxy once failures reach the threshold', () => {
    for (let i = 0; i < FAILURE_THRESHOLD; i++) recordFailure(health, 'proxy', 'boom')
    expect(isProxyBenched(health)).toBe(true)
    expect(health.benchedUntil).toBeGreaterThan(Date.now())
    expect(health.benchedUntil).toBeLessThanOrEqual(Date.now() + COOLDOWN_MS)
  })

  it('closes immediately on any success', () => {
    for (let i = 0; i < FAILURE_THRESHOLD; i++) recordFailure(health, 'proxy', 'boom')
    recordSuccess(health, 'proxy', 12)
    expect(isProxyBenched(health)).toBe(false)
    expect(health.consecutiveFailures).toBe(0)
    expect(health.lastLatencyMs).toBe(12)
  })

  it('reports as not benched once the cooldown window has passed', () => {
    recordFailure(health, 'proxy', 'boom')
    recordFailure(health, 'proxy', 'boom')
    expect(isProxyBenched(health, Date.now() + COOLDOWN_MS + 1)).toBe(false)
  })
})

describe('getRouterStatus', () => {
  beforeEach(() => { resetRouterOverrides(); resetRouterHealth() })

  it('reports the locked Gemini 3.8 Flash Low model', () => {
    const status = getRouterStatus()
    expect(status.modelId).toBe('gemini-3.8-flash-low')
    expect(status.provider).toBe('gemini')
    expect(status.locked).toBe(true)
    expect(status.defaultPlan).toEqual(['server', 'proxy', 'offline'])
    expect(status.benchedPlan).toEqual(['server', 'offline'])
  })

  it('honours a custom proxy base url but keeps the model locked', () => {
    setRouterBaseUrl('http://192.168.1.9:8080/v1')
    const status = getRouterStatus()
    expect(status.completionsUrl).toBe('http://192.168.1.9:8080/v1/chat/completions')
    expect(status.modelId).toBe(ROUTER_MODEL_ID)
    resetRouterOverrides()
  })
})

describe('parseRouterReply', () => {
  it('extracts the [EXERCISES] block and keeps the body clean', () => {
    const parsed = parseRouterReply([
      '• ۴ ست × ۸-۱۰ تکرار با RIR 1-2.',
      '[EXERCISES]',
      '- 0025: ۴ ست × ۸-۱۰ تکرار | پرس سینه',
      '[/EXERCISES]'
    ].join('\n'))

    expect(parsed.reply).toContain('۴ ست')
    expect(parsed.reply).not.toContain('[EXERCISES]')
    expect(parsed.exercises).toHaveLength(1)
    expect(parsed.exercises[0].id).toBe('0025')
    expect(parsed.exercises[0].note).toContain('پرس سینه')
  })

  it('always returns exactly three suggestions', () => {
    for (const text of ['یک پاسخ ساده', 'پاسخ\n[SUGGESTIONS]\n- فقط یکی']) {
      expect(parseRouterReply(text).suggestions).toHaveLength(3)
    }
  })

  it('handles an empty reply without throwing', () => {
    const parsed = parseRouterReply('')
    expect(parsed.reply).toBe('')
    expect(parsed.suggestions).toHaveLength(3)
    expect(parsed.exercises).toEqual([])
  })
})

describe('routeAssistantMessage', () => {
  beforeEach(() => { resetRouterOverrides(); resetRouterHealth() })

  it('skips the network entirely in offline mode and still answers', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const result = await routeAssistantMessage({
      message: 'برنامه تمرینی امروز من چیه؟',
      offlineOnly: true,
      context: {}
    })
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
    expect(result.route).toBe('offline')
    expect(result.isLiveLlm).toBe(false)
    expect(result.reply.length).toBeGreaterThan(0)
  })

  it('rejects an empty message locally, without a network call', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const result = await routeAssistantMessage({ message: '   ' })
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
    expect(result.reply).toBe('')
    expect(result.suggestions).toHaveLength(3)
  })

  it('always terminates on the offline tier when every network tier fails', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network down'))
    const result = await routeAssistantMessage({
      message: 'یک سوال که هیچ قانون محلی ای ندارد',
      context: {}
    })
    fetchSpy.mockRestore()

    expect(result.route).toBe('offline')
    expect(result.isLiveLlm).toBe(false)
    expect(result.reply.length).toBeGreaterThan(0)
  })

  it('sends the locked model id to the backend, never the requested one', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, reply: 'پاسخ', suggestions: ['الف', 'ب', 'ج'], exercises: [], isLiveLlm: true })
    })

    await routeAssistantMessage({
      message: 'پرس سینه با دمبل یا هالتر؟',
      modelId: 'deepseek-reasoner',
      context: {}
    })

    const [url, options] = fetchSpy.mock.calls[0]
    expect(url).toBe('/api/assistant/chat')
    const body = JSON.parse(options.body)
    expect(body.modelId).toBe(ROUTER_MODEL_ID)
    expect(body.provider).toBe('gemini')
    fetchSpy.mockRestore()
  })

  it('hits the local proxy with Gemini 3.8 Flash Low when the backend is down', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'server down' })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'پاسخ زنده از پروکسی' } }] })
      })

    const result = await routeAssistantMessage({
      message: 'الان چند کیلو بزنم؟',
      context: {}
    })

    const proxyCall = fetchSpy.mock.calls[1]
    expect(proxyCall[0]).toContain('/v1/chat/completions')
    expect(JSON.parse(proxyCall[1].body).model).toBe(ROUTER_MODEL_ID)
    expect(result.route).toBe('proxy')
    expect(result.isLiveLlm).toBe(true)
    expect(result.reply).toContain('پروکسی')
    fetchSpy.mockRestore()
  })

  it('benches the proxy after repeated failures so it is skipped next time', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 502, text: async () => 'bad gateway' })

    for (let i = 0; i < FAILURE_THRESHOLD; i++) {
      const res = await routeAssistantMessage({ message: 'یک پرسش عمومی درباره تمرین', context: {} })
      expect(res.route).toBe('offline')
    }
    expect(getRouterStatus().benched).toBe(true)

    fetchSpy.mockClear()
    fetchSpy.mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'پاسخ' } }] })
    })
    await routeAssistantMessage({ message: 'یک پرسش عمومی درباره تمرین', context: {} })

    const urls = fetchSpy.mock.calls.map(c => String(c[0]))
    expect(urls.some(u => u.includes('/v1/chat/completions'))).toBe(false)
    fetchSpy.mockRestore()
    resetRouterHealth()
  })
})