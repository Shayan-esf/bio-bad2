// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TraineeCard from './TraineeCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const baseTrainee = {
  id: 'tr_1',
  name: 'سهراب مرادی',
  initials: 'س‌م',
  age: 28,
  goal: 'افزایش حجم',
  split: 'PPL',
  membershipTier: 'private',
  planStatus: 'active',
  planExpiryDays: 14,
  daysSinceLastSession: 1,
  churnRiskLevel: 'low',
  hasPendingCheckin: false,
  sessionQuota: { totalPackageSessions: 24, completedSessions: 18, remainingSessions: 6 },
  biometrics: { weightKg: 78.5 },
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props => act(() => root.render(<TraineeCard trainee={baseTrainee} {...props} />))

describe('TraineeCard Avatar Rendering', () => {
  it('renders photo when trainee has photoUrl', () => {
    render({ trainee: { ...baseTrainee, photoUrl: 'https://example.com/photo.png' } })
    const img = container.querySelector('.trainee-card__avatar img')
    expect(img).toBeTruthy()
    expect(img.getAttribute('src')).toBe('https://example.com/photo.png')
  })

  it('renders CharacterAvatar svg when trainee has avatarId and no photo', () => {
    render({ trainee: { ...baseTrainee, photoUrl: '', avatarId: 'iron_power' } })
    const svg = container.querySelector('.trainee-card__avatar svg')
    expect(svg).toBeTruthy()
    expect(container.querySelector('.trainee-card__avatar img')).toBeFalsy()
  })

  it('renders initials when trainee has neither photo nor avatarId', () => {
    render({ trainee: { ...baseTrainee, photoUrl: '', avatarId: '' } })
    const avatar = container.querySelector('.trainee-card__avatar')
    expect(avatar.textContent.trim()).toBe('س‌م')
  })
})
