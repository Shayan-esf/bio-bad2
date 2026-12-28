// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import GymProfileModal from '../../views/settings/gyms/GymProfileModal.jsx'

const GYM = {
  id: 'gym_test',
  name: 'مجموعه ورزشی آزمون',
  managerName: 'مهندس رضایی',
  city: 'تهران - سعادت‌آباد',
  district: '۲',
  address: 'تهران، سعادت‌آباد، میدان کاج، پلاک ۴۵',
  phone: '۰۲۱۲۲۳۳۴۴۵۵',
  mobile: '۰۹۱۲۱۱۱۰۰۹۹',
  licensed: true,
  rating: 4.7,
  hallCapacity: 85,
  currentAttendance: 48,
  coachCount: 5,
  activeClassesCount: 6,
  membershipFeeMonthly: 2200000,
  coverImage: 'https://example.com/cover.jpg',
  description: 'مجموعه‌ای مدرن با سالن‌های مجزا برای آقایان و بانوان.',
  features: ['گیت هوشمند بیوپاد', 'استخر اختصاصی', 'پارکینگ', 'کافه سالم'],
  sessions: [{ title: 'سانس آقایان', time: '۰۷:۰۰ - ۱۳:۰۰' }],
  coaches: ['استاد موسوی (بدنسازی)', 'مربی رحیمی (فیتنس)'],
  gallery: [
    { url: 'https://example.com/g1.jpg', caption: 'سالن اصلی' },
    'https://example.com/g2.jpg',
    { url: 'https://example.com/g3.jpg', caption: 'استخر' },
  ],
}

const click = async el => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

const unmount = async root => {
  await act(async () => {
    root.unmount()
  })
}

describe('GymProfileModal', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  async function render(props = {}) {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <GymProfileModal
          gym={GYM}
          onSelectAsActive={vi.fn()}
          onClose={vi.fn()}
          {...props}
        />
      )
    })
    return root
  }

  it('renders the full-screen presentation with hero, capacity and partner badges', async () => {
    const root = await render()

    expect(container.textContent).toContain('مجموعه ورزشی آزمون')
    expect(container.textContent).toContain('تهران - سعادت‌آباد · ۲')
    expect(container.textContent).toContain('مخصوص آقایان')
    expect(container.textContent).toContain('ظرفیت سالن همین حالا')
    expect(container.textContent).toContain('مربیان مستقر')
    expect(container.textContent).toContain('کلاس‌های فعال')
    expect(container.textContent).toContain('درباره مجموعه')
    expect(container.textContent).toContain('مدیریت: مهندس رضایی')

    await unmount(root)
  })

  it('shows the gallery with captions and opens/closes the lightbox', async () => {
    const root = await render()

    expect(container.textContent).toContain('گالری تصاویر مجموعه')
    expect(container.textContent).toContain('۳ تصویر از سالن و امکانات')
    expect(container.textContent).toContain('سالن اصلی')

    const galleryButtons = Array.from(container.querySelectorAll('button[aria-label^="مشاهده تصویر"]'))
    expect(galleryButtons.length).toBe(3)

    await click(galleryButtons[0])
    const closeLightbox = document.querySelector('div[role="dialog"] button[aria-label="Close"], div[role="dialog"] button[aria-label="بستن"]')
    expect(closeLightbox).not.toBeNull()

    await click(closeLightbox)
    expect(document.querySelector('div[role="dialog"] button[aria-label="Close"], div[role="dialog"] button[aria-label="بستن"]')).toBeNull()

    await unmount(root)
  })

  it('lists amenities, working hours and coaches', async () => {
    const root = await render()

    expect(container.textContent).toContain('امکانات قابل پشتیبانی')
    expect(container.textContent).toContain('۴ امکان فعال در این مجموعه')
    expect(container.textContent).toContain('استخر اختصاصی')
    expect(container.textContent).toContain('برنامه سانس‌ها و روزهای باشگاه')
    expect(container.textContent).toContain('۰۷:۰۰ - ۱۳:۰۰')
    expect(container.textContent).toContain('مربیان مستقر در سالن')
    expect(container.textContent).toContain('استاد موسوی (بدنسازی)')

    await unmount(root)
  })

  it('covers closed days, holidays, gender tabs and private sessions', async () => {
    const gym = {
      ...GYM,
      closedOnWeekends: true,
      closedOnHolidays: true,
      hoursNote: 'در تعطیلات رسمی سالن بسته است.',
      vipPackagePrice: 3500000,
      sessions: [
        { id: 'men_am', gender: 'men', label: 'صبح', start: '07:00', end: '13:00', days: [0, 1, 2, 3, 6], note: 'کلاس کراس‌فیت' },
        { id: 'women_pm', gender: 'women', label: 'عصر', start: '14:00', end: '19:00', days: [0, 1, 2, 3, 5, 6], note: 'کلاس ایروبیک' },
        { id: 'vip', title: 'سانس خصوصی VIP', gender: 'men', time: '۲۰:۰۰ - ۲۲:۰۰' },
      ],
    }
    const root = await render({ gym })

    expect(container.querySelector('[aria-label="جمعه · تعطیل"]')).not.toBeNull()
    expect(container.textContent).toContain('در تعطیلات رسمی سالن تعطیل است')
    expect(container.textContent).toContain('جمعه‌ها سالن تعطیل است')
    expect(container.textContent).toContain('کلاس کراس‌فیت')
    expect(container.textContent).toContain('خصوصی VIP')
    expect(container.textContent).toContain('پکیج VIP و رزرو اختصاصی')
    expect(container.textContent).toContain('۳٬۵۰۰٬۰۰۰')

    const tabs = Array.from(container.querySelectorAll('button[aria-pressed]'))
    expect(tabs.length).toBe(3)
    const womenTab = tabs.find(b => b.textContent.includes('بانوان'))
    expect(womenTab).toBeTruthy()
    await click(womenTab)
    expect(container.textContent).toContain('کلاس ایروبیک')
    expect(container.textContent).not.toContain('کلاس کراس‌فیت')

    await unmount(root)
  })

  it('shows a graceful empty state when no schedule is registered', async () => {
    const root = await render({ gym: { ...GYM, sessions: [] } })

    expect(container.textContent).toContain('برنامه سانس‌ها هنوز ثبت نشده')

    await unmount(root)
  })

  it('builds a map link from the address and dialable tel links', async () => {
    const root = await render()

    const mapLink = container.querySelector('a[href*="google.com/maps/search"]')
    expect(mapLink).not.toBeNull()
    expect(decodeURIComponent(mapLink.getAttribute('href'))).toContain('میدان کاج')

    const telLinks = Array.from(container.querySelectorAll('a[href^="tel:"]'))
    expect(telLinks.length).toBeGreaterThan(0)
    // Persian digits are converted so the link is dialable on real devices
    expect(telLinks.map(a => a.getAttribute('href'))).toContain('tel:02122334455')

    await unmount(root)
  })

  it('shows pricing and lets the user select the gym as active', async () => {
    const onSelectAsActive = vi.fn()
    const root = await render({ onSelectAsActive })

    expect(container.textContent).toContain('شهریه ماهانه آزاد')
    expect(container.textContent).toContain('تومان')

    const selectBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('انتخاب به عنوان باشگاه من')
    )
    expect(selectBtn).toBeTruthy()
    await click(selectBtn)
    expect(onSelectAsActive).toHaveBeenCalledTimes(1)

    await unmount(root)
  })

  it('marks the current gym as active and disables re-selecting it', async () => {
    const onSelectAsActive = vi.fn()
    const root = await render({ isCurrent: true, onSelectAsActive })

    const activeBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('این باشگاه، باشگاه فعال شماست')
    )
    expect(activeBtn).toBeTruthy()
    expect(activeBtn.disabled).toBe(true)
    expect(container.textContent).toContain('باشگاه فعال شما')

    await unmount(root)
  })

  it('closes through the header button', async () => {
    const onClose = vi.fn()
    const root = await render({ onClose })

    const closeBtn = container.querySelector('button[aria-label="بستن پروفایل باشگاه"]')
    expect(closeBtn).not.toBeNull()
    await click(closeBtn)
    expect(onClose).toHaveBeenCalledTimes(1)

    await unmount(root)
  })

  it('renders coach profile links and action buttons', async () => {
    const root = await render()

    expect(container.textContent).toContain('مربیان مستقر در سالن')
    expect(container.textContent).toContain('مشاهده پروفایل کامل')

    const profileLinks = Array.from(container.querySelectorAll('a[href^="/coaches/"]'))
    expect(profileLinks.length).toBeGreaterThan(0)

    await unmount(root)
  })

  it('renders BioPad gym services section with interactive audience tabs', async () => {
    const root = await render()

    expect(container.textContent).toContain('خدمات هوشمند بیوپاد در این مجموعه')
    expect(container.textContent).toContain('برای ورزشکاران و اعضا')
    expect(container.textContent).toContain('برای مربیان سالن')
    expect(container.textContent).toContain('برای مدیریت باشگاه')
    expect(container.textContent).toContain('ورود بدون توقف با گیت هوشمند')

    // Click coaches tab
    const coachTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('برای مربیان سالن')
    )
    expect(coachTab).toBeTruthy()
    await click(coachTab)
    expect(container.textContent).toContain('رصد لحظه‌ای شاگردان در سالن')
    expect(container.textContent).toContain('طراحی برنامه با هوش مصنوعی')

    // Click gym management tab
    const gymTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('برای مدیریت باشگاه')
    )
    expect(gymTab).toBeTruthy()
    await click(gymTab)
    expect(container.textContent).toContain('گیت‌های هوشمند ضدجعل')

    await unmount(root)
  })

  it('renders member promotions card, social channels, and multi-model tuition plans', async () => {
    const root = await render()

    expect(container.textContent).toContain('پیشنهاد اختصاصی اعضا')
    expect(container.textContent).toContain('۱۵٪ تخفیف شهریه ماه اول')
    expect(container.textContent).toContain('شبکه‌های اجتماعی و کانال‌های ارتباطی')
    expect(container.textContent).toContain('اینستاگرام رسمی')
    expect(container.textContent).toContain('کانال تلگرام')
    expect(container.textContent).toContain('پشتیبانی واتساپ')
    expect(container.textContent).toContain('پلن‌های شهریه و وضعیت‌های عضویت')
    expect(container.textContent).toContain('وضعیت عضویت شما:')
    expect(container.textContent).not.toContain('نظرات و ارزیابی ورزشکاران')

    // Verify map link in location card
    const mapButtons = Array.from(container.querySelectorAll('a[href*="google.com/maps/search"]'))
    expect(mapButtons.length).toBeGreaterThanOrEqual(1)

    await unmount(root)
  })

  it('renders collapsible equipment zones and peak hours heatmap toggle', async () => {
    const root = await render()

    // Peak hours heatmap toggle
    expect(container.textContent).toContain('نمودار ساعات شلوغی')
    const heatmapToggle = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('نمودار ساعات شلوغی')
    )
    expect(heatmapToggle).toBeTruthy()
    await click(heatmapToggle)
    expect(container.textContent).toContain('ساعات شلوغی و خلوتی سالن')
    expect(container.textContent).toContain('اوج شلوغی')

    // Collapsible equipment accordion
    expect(container.textContent).toContain('تفکیک دستگاه‌ها و تجهیزات تخصصی سالن')
    expect(container.textContent).toContain('دستگاه‌های هوازی و کاردیو')
    expect(container.textContent).toContain('تردمیل‌های هوشمند با مانیتور لمسی')

    // Click on free weights zone to expand it
    const freeWeightsBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('وزنه آزاد، دمبل و هالتر المپیک')
    )
    expect(freeWeightsBtn).toBeTruthy()
    await click(freeWeightsBtn)
    expect(container.textContent).toContain('رک دمبل جفتی سنگین')

    await unmount(root)
  })
})
