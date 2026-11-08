// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import CoachAboutMeSectionManager, {
  TARGET_AUDIENCE_PRESETS,
  METHODOLOGY_PRESETS,
  HIGHLIGHT_PRESETS,
} from '@domains/coaching/features/profile/components/CoachAboutMeSectionManager.jsx'
import { CoachAboutStructuredShowcase } from '@domains/coaching/features/profile/sections/CoachAboutStructuredShowcase.jsx'

describe('CoachAboutMeSectionManager', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders mode switchers and triggers auto bio generation', async () => {
    const setBio = vi.fn()
    const setAboutStructured = vi.fn()
    const toast = vi.fn()

    const initialStructured = {
      experienceYears: '10',
      traineesCount: '500',
      education: 'ارشد فیزیولوژی',
      methodology: METHODOLOGY_PRESETS[0],
      targetAudience: [TARGET_AUDIENCE_PRESETS[0]],
      highlights: [HIGHLIGHT_PRESETS[0]],
    }

    await act(async () => {
      root.render(
        <CoachAboutMeSectionManager
          bio="متن قبلی"
          setBio={setBio}
          aboutStructured={initialStructured}
          setAboutStructured={setAboutStructured}
          toast={toast}
        />
      )
    })

    // Find auto bio generation button
    const buttons = Array.from(container.querySelectorAll('button'))
    const genBtn = buttons.find(b => b.textContent.includes('تولید متن از فیلدها'))
    expect(genBtn).toBeTruthy()

    await act(async () => {
      genBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(setBio).toHaveBeenCalled()
    const generatedBio = setBio.mock.calls[0][0]
    expect(generatedBio).toContain('۱۰ سال سابقه')
    expect(generatedBio).toContain('ارشد فیزیولوژی')
    expect(generatedBio).toContain('۵۰۰ ورزشکار')
  })

  it('toggles target audience chips', async () => {
    const setAboutStructured = vi.fn()

    await act(async () => {
      root.render(
        <CoachAboutMeSectionManager
          bio=""
          setBio={vi.fn()}
          aboutStructured={{
            experienceYears: '',
            traineesCount: '',
            education: '',
            methodology: '',
            targetAudience: [],
            highlights: [],
          }}
          setAboutStructured={setAboutStructured}
          toast={vi.fn()}
        />
      )
    })

    const buttons = Array.from(container.querySelectorAll('button'))
    const audienceBtn = buttons.find(b => b.textContent.includes(TARGET_AUDIENCE_PRESETS[1]))
    expect(audienceBtn).toBeTruthy()

    await act(async () => {
      audienceBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(setAboutStructured).toHaveBeenCalledWith(
      expect.objectContaining({
        targetAudience: [TARGET_AUDIENCE_PRESETS[1]],
      })
    )
  })
})

describe('CoachAboutStructuredShowcase', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders structured metrics, methodology, and highlights', async () => {
    const structuredData = {
      experienceYears: '8',
      traineesCount: '300',
      education: 'کارشناسی تربیت بدنی',
      methodology: 'هایپرتروفی بر مبنای اضافه بار',
      targetAudience: ['کاهش وزن', 'فیتنس بانوان'],
      highlights: ['بررسی هفتگی فرم بدن', 'پشتیبانی اختصاصی'],
    }

    await act(async () => {
      root.render(<CoachAboutStructuredShowcase aboutStructured={structuredData} isFa={true} />)
    })

    expect(container.textContent).toContain('۸ سال')
    expect(container.textContent).toContain('+۳۰۰ ورزشکار')
    expect(container.textContent).toContain('کارشناسی تربیت بدنی')
    expect(container.textContent).toContain('هایپرتروفی بر مبنای اضافه بار')
    expect(container.textContent).toContain('کاهش وزن')
    expect(container.textContent).toContain('فیتنس بانوان')
    expect(container.textContent).toContain('بررسی هفتگی فرم بدن')
    expect(container.textContent).toContain('پشتیبانی اختصاصی')
  })

  it('returns null when no structured data exists', async () => {
    await act(async () => {
      root.render(<CoachAboutStructuredShowcase aboutStructured={null} />)
    })

    expect(container.innerHTML).toBe('')
  })
})
