// The coach record as the editor holds it, the payload the admin save endpoint takes, and the
// completeness score the whole page is organised around. Every field here is one the public
// profile page (views/coaching/coach-profile) actually renders — nothing is editor-only except
// the three commercial values in `publish`.
import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { normalizeCertificates, normalizeGallery } from '@domains/coaching/lib/coach-media.js'

export const COACH_CATEGORIES = [
  { id: 'crossfit', label: 'کراس‌فیت و هایپرتروفی' },
  { id: 'bodybuilding', label: 'فیزیک و بادی‌بیلدینگ' },
  { id: 'corrective', label: 'اصلاحی و پیلاتس' },
]

export const COACH_STATUSES = [
  { id: 'verified', label: 'تایید شده و فعال', tone: 'ok' },
  { id: 'pending', label: 'در انتظار بررسی', tone: 'warn' },
  { id: 'suspended', label: 'معلق شده', tone: 'bad' },
]

export const WEEK_DAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']

export const CLASS_TIERS = ['خصوصی اختصاصی', 'نیمه‌خصوصی', 'گروهی تخصصی', 'کارگاه']
export const CLASS_LEVELS = ['تمام سطوح', 'مبتدی', 'متوسط', 'پیشرفته و حرفه‌ای', 'عمومی و چربی‌سوزی']

export const EDITOR_SECTIONS = [
  {
    id: 'identity',
    label: 'هویت و پرتره',
    icon: 'person',
    why: 'نام، پرتره و تخصص، اولین چیزی است که ورزشکار در کارت و هدر پروفایل می‌بیند. بدون پرتره، حرف اول نام جای عکس می‌نشیند.',
  },
  {
    id: 'about',
    label: 'درباره و تخصص',
    icon: 'note',
    why: 'بخش «درباره مربی» و ویجت‌های ساختاریافته صفحه از اینجا پر می‌شوند. متن خالی یعنی صفحه عمومی به معرفی نمونه برمی‌گردد.',
  },
  {
    id: 'media',
    label: 'گالری و مدارک',
    icon: 'image',
    why: 'شش عکس نخست به شکل بنتو در صفحه پروفایل چیده می‌شوند. گالری خالی، ویترین تصویری مربی را حذف می‌کند.',
  },
  {
    id: 'pricing',
    label: 'پکیج‌ها و تعرفه',
    icon: 'gem',
    why: 'جدول تعرفه صفحه پروفایل مستقیماً از این پکیج‌ها ساخته می‌شود؛ عنوان و توضیح هر پکیج همان چیزی است که شاگرد می‌خواند.',
  },
  {
    id: 'classes',
    label: 'کلاس‌های حضوری',
    icon: 'calendar',
    why: 'تب «حضوری» جدول تعرفه و برنامه هفتگی از این سانس‌ها ساخته می‌شود. بدون آن، سانس‌های نمونه نمایش داده می‌شوند.',
  },
  {
    id: 'career',
    label: 'سوابق باشگاهی',
    icon: 'briefcase',
    why: 'تایم‌لاین مسیر حرفه‌ای، سابقه همکاری با باشگاه‌ها را نشان می‌دهد و بیشترین اثر را روی اعتماد ورزشکار دارد.',
  },
  {
    id: 'honors',
    label: 'افتخارات و مدال',
    icon: 'trophy',
    why: 'ویترین افتخارات، مدال‌ها و احکام فدراسیون را کنار مدارک می‌چیند؛ خالی بودنش یعنی ویترین حذف می‌شود.',
  },
  {
    id: 'cases',
    label: 'نمونه‌های تحول',
    icon: 'trendingUp',
    why: 'اسلایدر قبل/بعد، قانع‌کننده‌ترین بخش صفحه است. هر کیس‌استادی با دو عکس و داستان، یک دلیل واقعی برای انتخاب مربی می‌سازد.',
  },
  {
    id: 'socials',
    label: 'ارتباط و شبکه‌ها',
    icon: 'share',
    why: 'دکمه‌های تماس هدر پروفایل از این فیلدها ساخته می‌شوند. بدون آن‌ها ورزشکار راه ارتباطی مستقیمی ندارد.',
  },
  {
    id: 'publish',
    label: 'انتشار و آمار',
    icon: 'gear',
    why: 'وضعیت انتشار، ظرفیت و آمارهای نمایشی صفحه. کمیسیون و ظرفیت فقط برای ادمین است و در صفحه عمومی دیده نمی‌شود.',
  },
]

const arr = value => (Array.isArray(value) ? value : [])
const num = value => Number(value) || 0
const str = value => String(value ?? '').trim()

function persianToday() {
  const d = getPersianDate(new Date())
  return toPersianDigits(`${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`)
}

const DEFAULT_PACKAGES = coach => [
  {
    id: 'single_session',
    name: 'جلسه تمرینی خصوصی (حضوری/آنلاین)',
    description: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی',
    category: 'private_session',
    price: num(coach?.sessionPrice) || 350000,
    period: 'هر جلسه',
    discount: 0,
    discountActive: false,
    active: true,
  },
  {
    id: 'monthly_plan',
    name: 'پکیج ماهانه برنامه تمرینی و تغذیه',
    description: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم',
    category: 'combo',
    price: num(coach?.monthlyPackagePrice) || 1200000,
    period: 'ماهانه',
    discount: 0,
    discountActive: false,
    active: true,
  },
  {
    id: 'vip_coaching',
    name: 'کوچینگ VIP تمام‌عیار بیوپاد',
    description: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم',
    category: 'vip',
    price: num(coach?.vipPackagePrice) || 2400000,
    period: 'ماهانه',
    discount: 0,
    discountActive: false,
    active: true,
  },
]

export function normalizePackages(list, coach) {
  const source = arr(list).length ? arr(list) : DEFAULT_PACKAGES(coach)
  return source.map((p, idx) => ({
    ...p,
    id: p.id || `pkg_${idx + 1}_${Math.random().toString(36).slice(2, 8)}`,
    name: p.name || p.title || '',
    description: p.description || p.desc || '',
    category: p.category || 'workout',
    price: num(p.price),
    discount: num(p.discount),
    discountActive: Boolean(p.discountActive),
    active: p.active !== false,
    period: p.period || 'ماهانه',
    features: arr(p.features),
  }))
}

export function initialDraft(coach) {
  const c = coach || {}
  return {
    id: c.id || null,
    userId: c.userId || '',
    name: c.name || '',
    specialty: c.specialty || '',
    category: c.category || 'crossfit',
    photoUrl: c.photoUrl || c.avatarUrl || '',
    location: c.location || c.gym || '',
    joinDate: c.joinDate || persianToday(),
    experienceYears: c.experienceYears !== undefined ? String(c.experienceYears) : '5',
    bio: c.bio || '',
    aboutStructured: c.aboutStructured || null,
    services: arr(c.services),
    gallery: normalizeGallery(c.gallery),
    certificates: normalizeCertificates(c.certificates),
    packages: normalizePackages(c.packages, c),
    sessionPrice: num(c.sessionPrice) || 350000,
    monthlyPackagePrice: num(c.monthlyPackagePrice) || 1200000,
    vipPackagePrice: num(c.vipPackagePrice) || 2400000,
    gymClasses: arr(c.gymClasses),
    careerTimeline: arr(c.careerTimeline),
    honors: arr(c.honors),
    caseStudies: arr(c.caseStudies),
    phone: c.phone || '',
    email: c.email || '',
    instagram: c.instagram || '',
    telegram: c.telegram || '',
    whatsapp: c.whatsapp || '',
    bale: c.bale || '',
    tiktok: c.tiktok || '',
    status: c.status || 'verified',
    showInDedicatedSheet: c.showInDedicatedSheet !== false,
    solarEnabled: c.solarEnabled === true,
    solarPublic: c.solarPublic === true,
    maxCapacity: c.maxCapacity !== undefined ? String(c.maxCapacity) : '20',
    activeTrainees: c.activeTrainees !== undefined ? String(c.activeTrainees) : '0',
    classesCount: c.classesCount !== undefined ? String(c.classesCount) : '1',
    commissionPct: c.commissionPct !== undefined ? String(c.commissionPct) : '15',
    onlineTrainees: c.onlineTrainees !== undefined ? String(c.onlineTrainees) : '',
    virtualUsersCount: c.virtualUsersCount !== undefined ? String(c.virtualUsersCount) : '',
  }
}

const HEADLINE = {
  single_session: 'sessionPrice',
  monthly_plan: 'monthlyPackagePrice',
  vip_coaching: 'vipPackagePrice',
}

export function headlineKeyOf(pkg) {
  return HEADLINE[pkg.id] || null
}

export function buildPayload(draft) {
  const packages = draft.packages
    .filter(pkg => str(pkg.name))
    .map(pkg => ({
      ...pkg,
      name: str(pkg.name),
      title: str(pkg.name),
      description: str(pkg.description),
      desc: str(pkg.description),
      period: pkg.period || 'ماهانه',
      price: num(pkg.price),
    }))

  // The three headline prices are the prices of the three canonical tiers, not a second copy
  // of them: whichever surface last edited the price wins.
  const headline = {
    sessionPrice: num(draft.sessionPrice),
    monthlyPackagePrice: num(draft.monthlyPackagePrice),
    vipPackagePrice: num(draft.vipPackagePrice),
  }
  packages.forEach(pkg => {
    const key = headlineKeyOf(pkg)
    if (key && pkg.price > 0) headline[key] = pkg.price
  })

  return {
    id: draft.id || undefined,
    userId: draft.userId || undefined,
    name: str(draft.name),
    specialty: str(draft.specialty) || 'بدنسازی و تناسب اندام',
    category: draft.category,
    photoUrl: str(draft.photoUrl),
    location: str(draft.location),
    joinDate: str(draft.joinDate),
    experienceYears: num(draft.experienceYears),
    bio: str(draft.bio),
    aboutStructured: draft.aboutStructured || null,
    services: draft.services.map(str).filter(Boolean),
    gallery: normalizeGallery(draft.gallery),
    certificates: normalizeCertificates(draft.certificates),
    packages,
    ...headline,
    gymClasses: draft.gymClasses,
    careerTimeline: draft.careerTimeline,
    honors: draft.honors,
    caseStudies: draft.caseStudies,
    phone: str(draft.phone),
    email: str(draft.email),
    instagram: str(draft.instagram),
    telegram: str(draft.telegram),
    whatsapp: str(draft.whatsapp),
    bale: str(draft.bale),
    tiktok: str(draft.tiktok),
    status: draft.status,
    showInDedicatedSheet: Boolean(draft.showInDedicatedSheet),
    solarEnabled: Boolean(draft.solarEnabled),
    solarPublic: Boolean(draft.solarEnabled) && Boolean(draft.solarPublic),
    maxCapacity: num(draft.maxCapacity),
    activeTrainees: num(draft.activeTrainees),
    classesCount: num(draft.classesCount),
    commissionPct: num(draft.commissionPct),
    onlineTrainees: num(draft.onlineTrainees),
    virtualUsersCount: num(draft.virtualUsersCount),
  }
}

// One checklist drives three surfaces: the ring in the header, the per-section badge on the rail
// and the "what to do next" list in the aside. Weights are relative impact on the public page,
// so the next-action list can honestly sort by what buys the most profile.
export function completenessOf(draft) {
  const about = draft.aboutStructured || {}
  const channels = [draft.instagram, draft.telegram, draft.whatsapp, draft.bale, draft.tiktok].filter(v => str(v))
  const withPhotos = draft.caseStudies.filter(cs => str(cs.beforePhoto) && str(cs.afterPhoto))
  const described = draft.packages.filter(pkg => str(pkg.name) && str(pkg.description))

  const items = [
    { id: 'name', section: 'identity', label: 'نام و نام خانوادگی مربی', weight: 6, done: Boolean(str(draft.name)) },
    { id: 'photo', section: 'identity', label: 'عکس پرتره ورزشی', weight: 9, done: Boolean(str(draft.photoUrl)) },
    { id: 'specialty', section: 'identity', label: 'حوزه تخصصی (چیپ‌های هدر)', weight: 5, done: Boolean(str(draft.specialty)) },
    { id: 'location', section: 'identity', label: 'شهر و محل فعالیت', weight: 4, done: Boolean(str(draft.location)) },
    { id: 'experience', section: 'identity', label: 'سابقه مربیگری (سال)', weight: 4, done: num(draft.experienceYears) > 0 },

    { id: 'bio', section: 'about', label: 'متن معرفی حداقل ۸۰ نویسه', weight: 7, done: str(draft.bio).length >= 80 },
    { id: 'method', section: 'about', label: 'متدولوژی تمرینی', weight: 4, done: Boolean(str(about.methodology)) },
    { id: 'education', section: 'about', label: 'تحصیلات آکادمیک', weight: 3, done: Boolean(str(about.education)) },
    { id: 'audience', section: 'about', label: 'جامعه هدف', weight: 3, done: arr(about.targetAudience).length > 0 },
    { id: 'principles', section: 'about', label: 'حداقل ۲ اصل کاری', weight: 3, done: arr(about.highlights).length >= 2 },
    { id: 'services', section: 'about', label: 'حداقل ۳ خدمت قابل ارائه', weight: 5, done: draft.services.filter(Boolean).length >= 3 },

    { id: 'gallery3', section: 'media', label: 'حداقل ۳ عکس در گالری', weight: 7, done: draft.gallery.length >= 3 },
    { id: 'gallery6', section: 'media', label: 'تکمیل بنتو با ۶ عکس', weight: 3, done: draft.gallery.length >= 6 },
    { id: 'certs', section: 'media', label: 'حداقل یک مدرک یا گواهی', weight: 5, done: draft.certificates.length >= 1 },

    { id: 'packages', section: 'pricing', label: 'حداقل ۳ پکیج فعال', weight: 5, done: draft.packages.filter(p => p.active !== false).length >= 3 },
    { id: 'pkgdesc', section: 'pricing', label: 'توضیح برای همه پکیج‌ها', weight: 3, done: draft.packages.length > 0 && described.length === draft.packages.length },

    { id: 'classes', section: 'classes', label: 'حداقل یک سانس حضوری', weight: 4, done: draft.gymClasses.length >= 1 },
    { id: 'career', section: 'career', label: 'حداقل یک سابقه باشگاهی', weight: 5, done: draft.careerTimeline.length >= 1 },
    { id: 'honors', section: 'honors', label: 'حداقل یک افتخار یا مدال', weight: 5, done: draft.honors.length >= 1 },
    { id: 'cases', section: 'cases', label: 'حداقل یک نمونه تحول', weight: 7, done: draft.caseStudies.length >= 1 },
    { id: 'casephotos', section: 'cases', label: 'عکس قبل و بعد برای نمونه‌ها', weight: 3, done: draft.caseStudies.length > 0 && withPhotos.length === draft.caseStudies.length },

    { id: 'phone', section: 'socials', label: 'شماره تماس مستقیم', weight: 4, done: Boolean(str(draft.phone)) },
    { id: 'channel', section: 'socials', label: 'حداقل یک شبکه اجتماعی', weight: 4, done: channels.length >= 1 },
    { id: 'channels2', section: 'socials', label: 'دو راه ارتباطی یا بیشتر', weight: 2, done: channels.length >= 2 },

    { id: 'visible', section: 'publish', label: 'نمایش در صفحه مربیان', weight: 3, done: Boolean(draft.showInDedicatedSheet) },
    { id: 'verified', section: 'publish', label: 'وضعیت تایید شده', weight: 3, done: draft.status === 'verified' },
  ]

  const total = items.reduce((sum, item) => sum + item.weight, 0)
  const earned = items.reduce((sum, item) => sum + (item.done ? item.weight : 0), 0)
  const bySection = {}
  EDITOR_SECTIONS.forEach(section => {
    const own = items.filter(item => item.section === section.id)
    const weight = own.reduce((sum, item) => sum + item.weight, 0)
    const got = own.reduce((sum, item) => sum + (item.done ? item.weight : 0), 0)
    bySection[section.id] = {
      total: own.length,
      done: own.filter(item => item.done).length,
      pct: weight ? Math.round((got / weight) * 100) : 100,
    }
  })

  return {
    score: Math.round((earned / total) * 100),
    items,
    bySection,
    missing: items.filter(item => !item.done).sort((a, b) => b.weight - a.weight),
  }
}

export function scoreTone(score) {
  if (score >= 85) return 'ok'
  if (score >= 50) return 'warn'
  return 'bad'
}

export function scoreLabel(score) {
  if (score >= 85) return 'پروفایل کامل و آماده جذب شاگرد'
  if (score >= 50) return 'پروفایل نیمه‌کامل — هنوز جای رشد دارد'
  return 'پروفایل ناقص — بخش‌های کلیدی خالی است'
}