const has = value => Boolean(String(value ?? '').trim())

const filledList = value => (Array.isArray(value) ? value.filter(Boolean) : [])

export const COACH_EDITOR_TABS = [
  { id: 'identity', label: 'هویت و برند', icon: 'personCircle' },
  { id: 'about', label: 'درباره مربی', icon: 'note' },
  { id: 'media', label: 'گالری و مدارک', icon: 'image' },
  { id: 'pricing', label: 'قیمت و بسته‌ها', icon: 'tag' },
  { id: 'classes', label: 'کلاس‌های حضوری', icon: 'calendar' },
  { id: 'credentials', label: 'افتخارات و سابقه', icon: 'trophy' },
  { id: 'cases', label: 'کیس‌استادی', icon: 'chartLine' },
  { id: 'contact', label: 'ارتباط و نمایش', icon: 'link' },
]

// Weights sum to exactly 100 so the ring never needs re-normalising.
export const COMPLETION_ITEMS = [
  {
    id: 'photo',
    tab: 'identity',
    label: 'تصویر پرتره حرفه‌ای',
    hint: 'اولین چیزی که ورزشکار در فهرست مربیان می‌بیند',
    weight: 10,
    done: d => has(d.photoUrl),
  },
  {
    id: 'name',
    tab: 'identity',
    label: 'نام و نام خانوادگی',
    weight: 4,
    done: d => has(d.name),
  },
  {
    id: 'specialty',
    tab: 'identity',
    label: 'تخصص اصلی مربی',
    weight: 4,
    done: d => has(d.specialty),
  },
  {
    id: 'location',
    tab: 'identity',
    label: 'شهر و محل فعالیت',
    weight: 4,
    done: d => has(d.location),
  },
  {
    id: 'bio',
    tab: 'about',
    label: 'معرفی حرفه‌ای (حداقل ۸۰ کاراکتر)',
    hint: 'ورزشکار باید بداند چرا باید شما را انتخاب کند',
    weight: 9,
    done: d => String(d.bio || '').trim().length >= 80,
  },
  {
    id: 'about',
    tab: 'about',
    label: 'کارت‌های ساختاریافته درباره مربی',
    hint: 'سابقه، متدولوژی و جامعه هدف',
    weight: 4,
    done: d => Boolean(
      d.aboutStructured
      && has(d.aboutStructured.experienceYears)
      && has(d.aboutStructured.methodology)
    ),
  },
  {
    id: 'services',
    tab: 'about',
    label: 'حداقل ۳ خدمت کلیدی',
    weight: 8,
    done: d => filledList(d.services).length >= 3,
  },
  {
    id: 'gallery',
    tab: 'media',
    label: 'حداقل ۳ عکس در گالری',
    hint: 'گالری ورزشی، اعتماد را چند برابر می‌کند',
    weight: 8,
    done: d => filledList(d.gallery).length >= 3,
  },
  {
    id: 'certificates',
    tab: 'media',
    label: 'حداقل ۱ مدرک یا گواهینامه',
    weight: 8,
    done: d => filledList(d.certificates).length >= 1,
  },
  {
    id: 'packages',
    tab: 'pricing',
    label: 'بسته قیمت‌گذاری فعال',
    weight: 8,
    done: d => filledList(d.packages).some(p => has(p.title) && Number(p.price) > 0),
  },
  {
    id: 'capacity',
    tab: 'pricing',
    label: 'ظرفیت پذیرش شاگرد',
    weight: 4,
    done: d => Number(d.maxCapacity) > 0,
  },
  {
    id: 'classes',
    tab: 'classes',
    label: 'حداقل ۱ کلاس حضوری',
    hint: 'کلاس‌ها در صفحه مربی و برنامه هفتگی نمایش داده می‌شوند',
    weight: 8,
    done: d => filledList(d.gymClasses).length >= 1,
  },
  {
    id: 'honors',
    tab: 'credentials',
    label: 'دستاورد یا مدال',
    weight: 4,
    done: d => filledList(d.honors).length >= 1,
  },
  {
    id: 'career',
    tab: 'credentials',
    label: 'سابقه باشگاهی',
    weight: 4,
    done: d => filledList(d.careerTimeline).length >= 1,
  },
  {
    id: 'caseStudies',
    tab: 'cases',
    label: 'کیس‌استادی تبدیل شاگرد',
    hint: 'قبل و بعد، قوی‌ترین دلیل برای انتخاب شماست',
    weight: 6,
    done: d => filledList(d.caseStudies).length >= 1,
  },
  {
    id: 'contact',
    tab: 'contact',
    label: 'راه ارتباطی و شبکه اجتماعی',
    weight: 7,
    done: d => (has(d.phone) || has(d.email))
      && [d.instagram, d.telegram, d.whatsapp, d.bale, d.tiktok].some(has),
  },
]

export function coachCompletion(draft = {}) {
  const entries = COMPLETION_ITEMS.map(item => ({
    ...item,
    done: Boolean(item.done(draft)),
  }))
  const earned = entries.reduce((sum, item) => sum + (item.done ? item.weight : 0), 0)
  const missing = entries.filter(item => !item.done)
  const missingByTab = missing.reduce((acc, item) => {
    acc[item.tab] = (acc[item.tab] || 0) + 1
    return acc
  }, {})
  return {
    percent: Math.max(0, Math.min(100, Math.round(earned))),
    earned,
    entries,
    missing,
    missingByTab,
    doneCount: entries.length - missing.length,
    totalCount: entries.length,
  }
}

export function completionMessage(percent) {
  if (percent >= 100) {
    return {
      title: 'پروفایل طلایی',
      text: 'همه بخش‌های اثرگذار تکمیل شده است. این پروفایل آماده معرفی به ورزشکاران است.',
      tone: 'var(--green)',
    }
  }
  if (percent >= 70) {
    return {
      title: 'پروفایل پیشرفته',
      text: 'فقط چند قدم تا پروفایل کامل مانده. مربیان با پروفایل کامل در فهرست ویژه بالاتر دیده می‌شوند.',
      tone: 'var(--acc)',
    }
  }
  if (percent >= 40) {
    return {
      title: 'در مسیر تکمیل',
      text: 'بخش‌های اصلی مشخص است؛ عکس، گالری و کیس‌استادی بیشترین اثر را روی جذب شاگرد دارند.',
      tone: 'var(--amber)',
    }
  }
  return {
    title: 'شروع تکمیل پروفایل',
    text: 'مربیانی که پروفایل کامل دارند چند برابر بیشتر توسط ورزشکاران انتخاب می‌شوند. از عکس و معرفی شروع کنید.',
    tone: 'var(--label-2)',
  }
}
