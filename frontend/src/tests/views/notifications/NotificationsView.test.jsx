// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import NotificationsView from '../../../views/notifications/NotificationsView.jsx'
import NotificationSettingsSheet from '../../../views/notifications/components/NotificationSettingsSheet.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

const mockOpenSheet = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({
    toast: vi.fn(),
    openSheet: mockOpenSheet,
  }),
}))

vi.mock('@domains/today/index.js', () => ({
  detectTodayEvents: () => [
    {
      id: 'gym_membership_expired',
      category: 'gym',
      priority: 1,
      tone: 'red',
      icon: 'tag',
      titleFa: 'انقضای اشتراک باشگاه',
      titleEn: 'Gym Membership Expired',
      descFa: 'اشتراک باشگاه اکسیژن شما به پایان رسیده است.',
      descEn: 'Your gym membership has expired.',
      actionLabelFa: 'تمدید اشتراک',
      actionLabelEn: 'Renew Pass',
      actionType: 'navigate',
      actionUrl: '/membership',
    },
    {
      id: 'workout_today_evening',
      category: 'workout',
      priority: 3,
      tone: 'blue',
      icon: 'bolt',
      titleFa: 'یادآور تمرین عصرگاهی',
      titleEn: 'Evening Workout Reminder',
      descFa: 'جلسه تمرین امروز هنوز انجام نشده است.',
      descEn: 'Your workout for today is pending.',
      actionLabelFa: 'شروع تمرین',
      actionLabelEn: 'Start Workout',
      actionType: 'workout',
    },
  ],
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockImplementation(url => {
    if (url === '/api/announcements') {
      return Promise.resolve({
        announcements: [
          {
            id: 'ann-urgent',
            title: 'هشدار قطعی موقت سرور',
            content: 'سرور امشب به مدت ۱۰ دقیقه بروزرسانی دارد.',
            priority: 'urgent',
            createdAt: '2026-11-01T10:00:00Z',
          },
          {
            id: 'ann-normal',
            title: 'نکته ورزشی هفته',
            content: 'حتما آب کافی در حین تمرین بنوشید.',
            priority: 'normal',
            createdAt: '2026-11-02T10:00:00Z',
          },
        ],
      })
    }
    if (url === '/api/changelog') {
      return Promise.resolve({
        ok: true,
        latest: {
          id: 'v2_4',
          version: 'v2.4.0',
          title: 'بروزرسانی جدید بیو پاد',
          summary: 'امکانات جدید اضافه شد.',
          releaseDate: '۱۴۰۵/۰۸/۱۰',
        },
      })
    }
    if (url === '/api/remarketing/rules') {
      return Promise.resolve({ rules: [] })
    }
    return Promise.resolve({})
  }),
}))

let host, root

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
  mockOpenSheet.mockClear()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
})

describe('NotificationsView', () => {
  it('renders header with Notifications title and back button', async () => {
    await act(async () => {
      root.render(<NotificationsView />)
    })

    expect(host.textContent).toContain('اعلان‌ها')
    expect(host.querySelector('button[aria-label="بازگشت"]')).not.toBeNull()
  })

  it('renders smart events data (title, description, and action button) properly without blanks', async () => {
    await act(async () => {
      root.render(<NotificationsView />)
    })

    // Data must not be empty!
    expect(host.textContent).toContain('انقضای اشتراک باشگاه')
    expect(host.textContent).toContain('اشتراک باشگاه اکسیژن شما به پایان رسیده است.')
    expect(host.textContent).toContain('تمدید اشتراک')

    expect(host.textContent).toContain('یادآور تمرین عصرگاهی')
    expect(host.textContent).toContain('جلسه تمرین امروز هنوز انجام نشده است.')
    expect(host.textContent).toContain('شروع تمرین')
  })

  it('triggers notification settings sheet when settings button is clicked', async () => {
    await act(async () => {
      root.render(<NotificationsView />)
    })

    const settingsBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('تنظیمات') && b.textContent.includes('اعلان‌ها')
    )
    expect(settingsBtn).toBeDefined()

    await act(async () => {
      settingsBtn.click()
    })

    expect(mockOpenSheet).toHaveBeenCalledTimes(1)
  })

  it('renders NotificationSettingsSheet with category toggles and handles switch events', async () => {
    const handleFiltersChange = vi.fn()
    const handleClose = vi.fn()

    await act(async () => {
      root.render(
        <NotificationSettingsSheet
          initialFilters={{ workout: true, gym: false }}
          onFiltersChange={handleFiltersChange}
          onClose={handleClose}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('فیلترها و تنظیمات اعلان‌ها')
    expect(host.textContent).toContain('یادآورهای تمرین و برنامه روزانه')
    expect(host.textContent).toContain('هشدارهای اشتراک و دسترسی باشگاه')
    expect(host.textContent).toContain('اهداف کالری و تغذیه')
    expect(host.textContent).toContain('یادآور نوشیدن آب و هیدراتاسیون')

    // Find quick toggle buttons
    const enableAllBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('روشن کردن همه')
    )
    const disableAllBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('خاموش کردن همه')
    )
    expect(enableAllBtn).toBeDefined()
    expect(disableAllBtn).toBeDefined()

    // Click disable all
    await act(async () => {
      disableAllBtn.click()
    })
    expect(handleFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ workout: false, gym: false, calorie: false })
    )

    // Click enable all
    await act(async () => {
      enableAllBtn.click()
    })
    expect(handleFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ workout: true, gym: true, calorie: true })
    )
  })
})
