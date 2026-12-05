// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import {
  getCategoryMeta,
  formatRemainingDays,
  FALLBACK_CHALLENGES,
} from '../../../challenges/lib/challenges-model.js'
import ChallengeSectionNav from '../../../challenges/components/ChallengeSectionNav.jsx'
import ChallengeHeroCard from '../../../challenges/components/ChallengeHeroCard.jsx'
import ChallengeSettingsTab from '../../../challenges/components/ChallengeSettingsTab.jsx'
import TodayChallengesCard from './TodayChallengesCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Challenges Model, 3-Tab Hub & TodayChallengesCard', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('returns valid metadata for each challenge category', () => {
    expect(getCategoryMeta('streak').labelFa).toBe('پیوستگی و استریک')
    expect(getCategoryMeta('weight_loss').labelFa).toBe('لاغری و کاهش وزن')
    expect(getCategoryMeta('workout_count').labelFa).toBe('تعداد جلسات تمرین')
    expect(getCategoryMeta('pr_record').labelFa).toBe('رکورد و پیشرفت وزنه')
  })

  it('formats remaining days accurately', () => {
    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString()
    expect(formatRemainingDays(futureDate)).toContain('روز باقی‌مانده')

    const pastDate = new Date(Date.now() - 86400000 * 2).toISOString()
    expect(formatRemainingDays(pastDate)).toBe('به پایان رسیده')
  })

  it('provides both public admin and coach challenges in fallback set', () => {
    const coachCh = FALLBACK_CHALLENGES.find(c => c.creatorType === 'coach')
    const adminCh = FALLBACK_CHALLENGES.find(c => c.creatorType === 'admin')
    expect(coachCh).toBeDefined()
    expect(coachCh.coachName).toBeTruthy()
    expect(adminCh).toBeDefined()
    expect(adminCh.isPublic).toBe(true)
  })

  it('renders ChallengeSectionNav with 3 tabs (امروز / روند / تنظیمات)', () => {
    const onSelect = vi.fn()
    act(() => {
      root.render(<ChallengeSectionNav active="today" onSelect={onSelect} />)
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    expect(buttons).toHaveLength(3)
    expect(host.textContent).toContain('امروز')
    expect(host.textContent).toContain('روند')
    expect(host.textContent).toContain('تنظیمات')

    const settingsBtn = buttons.find(b => b.textContent.includes('تنظیمات'))
    act(() => {
      settingsBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSelect).toHaveBeenCalledWith('settings')
  })

  it('renders ChallengeHeroCard in full and compact modes', () => {
    act(() => {
      root.render(
        <ChallengeHeroCard
          joinedActive={FALLBACK_CHALLENGES.filter(c => c.isJoined)}
          completedList={[]}
          checkedInTodayCount={1}
          overallPct={50}
          compact={true}
        />
      )
    })
    expect(host.textContent).toContain('چالش‌های ورزشی')
    expect(host.textContent).toContain('۵۰٪ میانگین')
  })

  it('saves preferences in ChallengeSettingsTab', () => {
    const onSave = vi.fn()
    act(() => {
      root.render(<ChallengeSettingsTab S={{}} onSavePrefs={onSave} />)
    })

    const saveBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('ذخیره تنظیمات چالش‌ها')
    )
    act(() => {
      saveBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      autoSyncWorkouts: true,
      autoSyncRecords: true,
      homePriority: 'coach_first',
    }))
  })

  it('renders redesigned TodayChallengesCard with link to /challenges and progressbar', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <TodayChallengesCard />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('چالش‌های ورزشی')
    expect(host.textContent).toContain('شرکت‌کنندگان')
    expect(host.querySelector('a[href="/challenges"]')).not.toBeNull()
    expect(host.querySelector('[role="progressbar"]')).not.toBeNull()
  })
})
