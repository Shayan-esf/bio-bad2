import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  hexHasLeadingZeroBits,
  solvePowChallenge,
  attestFromChallenge,
  buildSignedHeaders,
  getClientToken,
  clearClientToken,
} from './client-attest.js'
import { sha256HexJs } from './sha256.js'

describe('client-attest PoW + per-request signing', () => {
  beforeEach(() => {
    clearClientToken()
    vi.restoreAllMocks()
  })

  it('verifies leading zero bits accurately', () => {
    expect(hexHasLeadingZeroBits('000fff', 12)).toBe(true)
    expect(hexHasLeadingZeroBits('001fff', 12)).toBe(false)
    expect(hexHasLeadingZeroBits('007fff', 9)).toBe(true)
    expect(hexHasLeadingZeroBits('008fff', 9)).toBe(false)
  })

  it('solves a PoW challenge whose SHA-256 matches required difficulty', async () => {
    const challenge = { nonce: 'abc123nonce', diff: 8 }
    const solution = await solvePowChallenge(challenge)
    expect(solution).toBeTruthy()
    const bytes = new TextEncoder().encode(`${challenge.nonce}:${solution}`)
    const hex = sha256HexJs(bytes)
    expect(hexHasLeadingZeroBits(hex, 8)).toBe(true)
  })

  it('attests via /api/client/attest and generates monotonic signed request headers', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, token: 'signed.token.value', proofKey: 'ephemeral-key-32', expiresIn: 900 }),
    })
    vi.stubGlobal('fetch', mockFetch)

    const token = await attestFromChallenge(
      { nonce: 'n-test', ts: Date.now(), diff: 8, sig: 'sig123' },
      '/api/client/attest',
    )
    expect(token).toBe('signed.token.value')
    expect(getClientToken()).toBe('signed.token.value')

    const h1 = buildSignedHeaders('GET', '/api/calorie/foods?q=برنج')
    const h2 = buildSignedHeaders('GET', '/api/recipes?q=قرمه')
    expect(h1['X-Client-Token']).toBe('signed.token.value')
    expect(h1['X-Client-Seq']).toBe('1')
    expect(h2['X-Client-Seq']).toBe('2')
    expect(h1['X-Client-Sig']).toHaveLength(64)
    expect(h1['X-Client-Sig']).not.toBe(h2['X-Client-Sig'])
  })
})
