import { describe, it, expect, afterEach } from 'vitest'
import { DEFAULT_MEMBERSHIP, demoMembership, membershipOf } from './membership-model.js'
import { setSampleGym } from './sample-gym.js'

const SAMPLE = {
  id: 'gym_2',
  name: 'باشگاه آیرون فیت',
  city: 'تهران',
  district: 'ونک',
  address: 'خیابان ونک',
  phone: '۰۲۱۸۸۷۷',
  membershipFeeMonthly: 0,
}

afterEach(() => setSampleGym(null))

describe('demo membership from the sample gym', () => {
  it('marks the sample gym on the demo pass, keeping a zero fee', () => {
    setSampleGym(SAMPLE)
    const mem = membershipOf({})
    expect(mem.gymId).toBe('gym_2')
    expect(mem.gymName).toBe('باشگاه آیرون فیت')
    expect(mem.feeAmount).toBe(0)
    expect(mem.isDefaultDemo).toBe(true)
  })

  it('falls back to the shipped demo when no sample is chosen', () => {
    const mem = membershipOf({})
    expect(mem.gymName).toBe(DEFAULT_MEMBERSHIP.gymName)
    expect(mem.feeAmount).toBe(DEFAULT_MEMBERSHIP.feeAmount)
    expect(demoMembership()).toEqual(DEFAULT_MEMBERSHIP)
  })

  it('never overrides a membership the user actually registered', () => {
    setSampleGym(SAMPLE)
    const mem = membershipOf({ gymMembership: { gymName: 'باشگاه خودم', feeAmount: 1200000 } })
    expect(mem.gymName).toBe('باشگاه خودم')
    expect(mem.feeAmount).toBe(1200000)
    expect(mem.isDefaultDemo).toBe(false)
  })
})
