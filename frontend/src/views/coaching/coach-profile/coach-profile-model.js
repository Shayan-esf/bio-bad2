import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { normalizeCertificates, normalizeGallery } from '@domains/coaching/lib/coach-media.js'

// The photo dissolves into the page body, the same treatment the gym profile uses.
export const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
}

const CATEGORY_LABEL = {
  crossfit: { fa: 'کراس‌فیت و هایپرتروفی', en: 'CrossFit & hypertrophy' },
  corrective: { fa: 'اصلاحی و پیلاتس', en: 'Corrective & Pilates' },
  bodybuilding: { fa: 'فیزیک و بادی‌بیلدینگ', en: 'Physique & bodybuilding' },
}

export function toAsciiDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

export function initialsOf(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
}

export function socialLinks(coach, isFa) {
  return [
    coach.telegram && {
      key: 'telegram',
      icon: 'telegram',
      label: isFa ? 'تلگرام' : 'Telegram',
      href: `https://t.me/${String(coach.telegram).replace('@', '').trim()}`,
      tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
    coach.instagram && {
      key: 'instagram',
      icon: 'instagram',
      label: isFa ? 'اینستاگرام' : 'Instagram',
      href: `https://instagram.com/${String(coach.instagram).replace('@', '').trim()}`,
      tone: 'bg-pink-500/12 text-pink-600 dark:text-pink-400',
    },
    coach.whatsapp && {
      key: 'whatsapp',
      icon: 'whatsapp',
      label: isFa ? 'واتس‌اپ' : 'WhatsApp',
      href: `https://wa.me/${toAsciiDigits(coach.whatsapp).replace(/\D/g, '')}`,
      tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    coach.bale && {
      key: 'bale',
      icon: 'bale',
      label: isFa ? 'بله' : 'Bale',
      href: `https://ble.ir/${String(coach.bale).replace('@', '').trim()}`,
      tone: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    },
    coach.tiktok && {
      key: 'tiktok',
      icon: 'tiktok',
      label: isFa ? 'تیک‌تاک' : 'TikTok',
      href: `https://tiktok.com/@${String(coach.tiktok).replace('@', '').trim()}`,
      tone: 'bg-purple-500/12 text-purple-600 dark:text-purple-400',
    },
  ].filter(Boolean)
}

export function coachProfileDetail(coach, isFa) {
  const price = coach.monthlyPackagePrice || coach.sessionPrice || 0
  const services = Array.isArray(coach.services) ? coach.services.filter(Boolean) : []
  const galleryItems = normalizeGallery(coach.gallery || [])
  const gallery = galleryItems.length
    ? normalizeGallery([
      ...(coach.photoUrl ? [{ url: coach.photoUrl, caption: isFa ? 'عکس مربی' : 'Coach' }] : []),
      ...galleryItems,
    ])
    : []
  const certificates = normalizeCertificates(coach.certificates || [])
  const heroPhoto = coach.photoUrl || galleryItems[0]?.url || ''
  const specialtyChips = String(coach.specialty || '').split(/[،,]/).map(item => item.trim()).filter(Boolean)
  const category = CATEGORY_LABEL[coach.category] ? CATEGORY_LABEL[coach.category][isFa ? 'fa' : 'en'] : ''

  const capacity = Number(coach.maxCapacity) || 0
  const activeTrainees = Number(coach.activeTrainees) || 0
  const freeSeats = Math.max(0, capacity - activeTrainees)
  const capacityFull = capacity > 0 && freeSeats === 0
  const usedPct = capacity > 0 ? Math.min(100, Math.round((activeTrainees / capacity) * 100)) : 0

  // Remote & virtual coaching metrics — only what the coach has actually recorded.
  const onlineTrainees = Number(coach.onlineTrainees) || 0
  const virtualUsersCount = Number(coach.virtualUsersCount) || 0

  // Dedicated remote & online coaching packages
  const onlinePackages = [
    {
      id: 'monthly_plan',
      title: isFa ? 'پکیج ماهانه برنامه تمرینی و تغذیه آنلاین' : 'Monthly Online Training & Diet Plan',
      price: coach.monthlyPackagePrice || 1200000,
      period: isFa ? '۴ هفته' : '4 weeks',
      desc: isFa
        ? 'طراحی اختصاصی برنامه تمرینی در اپلیکیشن، رژیم غذایی ماکروشمار و همراهی مربی مجازی هوشمند'
        : 'Custom app-based routine, macro diet and AI virtual coach support',
      recommended: true,
      badge: isFa ? 'محبوب‌ترین (پیشنهاد طلایی)' : 'Most Popular',
      category: 'online',
      features: [
        isFa ? 'طراحی روتین تمرینی اختصاصی ۴ هفته‌ای در اپلیکیشن' : '4-week custom in-app workout routine',
        isFa ? 'برنامه غذایی هدفمند و بالانس درشت‌مغذی‌ها' : 'Macro-balanced nutrition plan',
        isFa ? 'دسترسی ۲۴ ساعته به مربی مجازی و پاسخگویی هوشمند' : '24/7 AI virtual coach access',
        isFa ? 'پایش هفتگی تغییرات وزن، سایز و اصلاح برنامه' : 'Weekly check-in & plan adjustments',
        isFa ? 'پشتیبانی مستقیم در پیام‌رسان توسط تیم مربی' : 'Direct messenger support',
      ],
    },
    {
      id: 'vip_coaching',
      title: isFa ? 'کوچینگ VIP غیرحضوری با مربی مجازی و تماس تصویری' : 'VIP All-Inclusive Remote Coaching',
      price: coach.vipPackagePrice || 2400000,
      period: isFa ? 'ماهانه' : 'Monthly',
      desc: isFa
        ? 'پایش بیومتریک روزانه، آنالیز نامحدود ویدیویی فرم حرکات، جلسات تصویری هفتگی با استاد'
        : 'Daily biometrics, unlimited video form review, weekly 1-on-1 video calls',
      badge: isFa ? 'ویژه و فوق‌حرفه‌ای' : 'VIP Elite',
      category: 'online',
      features: [
        isFa ? 'جلسات ویدیویی هفتگی ۱ به ۱ با استاد' : 'Weekly 1-on-1 video consultation',
        isFa ? 'آنالیز ویدیویی نامحدود فرم و بیومکانیک حرکات' : 'Unlimited video form & posture review',
        isFa ? 'پایش روزانه بیومتریک، خواب و ریکاوری در اپ' : 'Daily biometric & recovery monitoring',
        isFa ? 'مربی مجازی اختصاصی بیوپاد بر پایه متد استاد' : 'Dedicated AI coach tuned to method',
        isFa ? 'اولویت اول در پاسخگویی مستقیم بدون معطلی' : 'Priority direct messaging',
      ],
    },
    {
      id: 'single_session',
      title: isFa ? 'آنالیز غیرحضوری فرم و بیومکانیک حرکات' : 'Online Biomechanics & Form Review',
      price: coach.sessionPrice || 350000,
      period: isFa ? 'تک ارزیابی' : 'Single review',
      desc: isFa
        ? 'بررسی ویدیوی ارسالی شما از حرکات، رفع خطاهای تکنیکی و پاسچر با فیدبک صوتی و متنی استاد'
        : 'Video review of your lifts and posture with personal audio/text feedback',
      badge: isFa ? 'ارزیابی آنلاین' : 'Online Review',
      category: 'online',
      features: [
        isFa ? 'آنالیز فریم‌به‌فریم اجرای حرکات اصلی توسط استاد' : 'Frame-by-frame biomechanical review',
        isFa ? 'فیدبک صوتی و متنی کامل روی ویدیوهای ارسالی' : 'Detailed voice & text technical cues',
        isFa ? 'ارائه روتین اصلاحی و تمرینات مکمل' : 'Corrective mobility exercises plan',
      ],
    },
  ]

  // In-person gym classes & hands-on coaching sessions
  const inPersonClasses = Array.isArray(coach.gymClasses) && coach.gymClasses.length > 0
    ? coach.gymClasses
    : [
      {
        id: 'class_session_1',
        title: isFa
          ? (coach.category === 'corrective' ? 'کلاس حضوری پیلاتس و انعطاف‌پذیری تخصصی' : 'سانس نیمه‌خصوصی هایپرتروفی و بدنسازی')
          : 'Semi-Private Hypertrophy Session',
        tier: isFa ? 'نیمه‌خصوصی' : 'Semi-Private',
        level: isFa ? 'پیشرفته و حرفه‌ای' : 'Advanced',
        days: isFa ? ['شنبه', 'دوشنبه', 'چهارشنبه'] : ['Sat', 'Mon', 'Wed'],
        time: '۰۸:۰۰ الی ۰۹:۳۰',
        schedule: isFa ? 'شنبه، دوشنبه، چهارشنبه • ۰۸:۰۰ الی ۰۹:۳۰' : 'Sat, Mon, Wed • 08:00 - 09:30',
        venue: isFa ? 'سالن اصلی باشگاه - جایگاه وزنه‌های آزاد' : 'Main Gym Floor - Free Weights Zone',
        price: 1800000,
        period: isFa ? 'ترم ماهانه' : 'Monthly term',
        capacity: 6,
        booked: 4,
        freeSeats: 2,
        isFull: false,
        category: 'in_person',
        features: [
          isFa ? 'تمرین در سالن زیر نظر مستقیم و هدایت استاد' : 'Direct hands-on gym coaching',
          isFa ? 'ظرفیت محدود ۶ نفره جهت نظارت دقیق بر تک‌تک ست‌ها' : 'Max 6 trainees for focused cueing',
          isFa ? 'رکوردگیری ادواری و ثبت تمرین در اپلیکیشن' : 'Periodic max testing & app logging',
        ],
      },
      {
        id: 'class_session_2',
        title: isFa
          ? (coach.category === 'corrective' ? 'سانس کارگاهی اصلاح پاسچر و ستون فقرات' : 'سانس کراس‌فیت و توان هوازی')
          : 'CrossFit & Conditioning Class',
        tier: isFa ? 'گروهی تخصصی' : 'Specialized Group',
        level: isFa ? 'عمومی و چربی‌سوزی' : 'All Levels',
        days: isFa ? ['یکشنبه', 'سه‌شنبه', 'پنجشنبه'] : ['Sun', 'Tue', 'Thu'],
        time: '۱۷:۰۰ الی ۱۸:۳۰',
        schedule: isFa ? 'یکشنبه، سه‌شنبه، پنجشنبه • ۱۷:۰۰ الی ۱۸:۳۰' : 'Sun, Tue, Thu • 17:00 - 18:30',
        venue: isFa ? 'باکس تمرینات فانکشنال و کراس‌فیت' : 'Functional Fitness Box',
        price: 2000000,
        period: isFa ? 'ترم ماهانه' : 'Monthly term',
        capacity: 8,
        booked: 8,
        freeSeats: 0,
        isFull: true,
        category: 'in_person',
        features: [
          isFa ? 'تمرینات پرفشار WOD و آمادگی جسمانی تیمی' : 'High-intensity WOD & conditioning',
          isFa ? 'سنجش ضربان قلب زنده و رقابت سالم گروهی' : 'Live heart rate monitoring',
          isFa ? 'امکان ثبت‌نام در لیست رزرو برای ترم آینده' : 'Waitlist reservation for next cycle',
        ],
      },
      {
        id: 'class_private_in_person',
        title: isFa ? 'تمرین خصوصی ۱ به ۱ با مربی در باشگاه' : 'In-Person 1-on-1 Gym Session',
        tier: isFa ? 'خصوصی اختصاصی' : 'Private 1-on-1',
        level: isFa ? 'تمام سطوح' : 'All Levels',
        days: isFa ? ['توافقی با مربی'] : ['By appointment'],
        time: isFa ? 'ساعات خلوت سالن' : 'Off-peak gym hours',
        schedule: isFa ? 'هماهنگی روز و ساعت بر اساس برنامه شما' : 'Flexible schedule upon agreement',
        venue: isFa ? 'سالن VIP و بخش وزنه‌های آزاد باشگاه' : 'VIP Studio & Gym Floor',
        price: coach.sessionPrice ? Math.round(coach.sessionPrice * 1.35) : 550000,
        period: isFa ? 'هر جلسه' : 'Per session',
        capacity: 1,
        booked: 0,
        freeSeats: 1,
        isFull: false,
        category: 'in_person',
        features: [
          isFa ? 'همراهی ثانیه‌به‌ثانیه در تک‌تک حرکات و تنظیم وزنه‌ها' : 'Second-by-second hands-on spot & coaching',
          isFa ? 'ارزیابی بیومکانیک زنده و اصلاح فوری راستای مفاصل' : 'Real-time biomechanical correction',
          isFa ? 'امکان تلفیق با برنامه تغذیه و مربیگری اپلیکیشن' : 'Seamless integration with app meal plan',
        ],
      },
    ]

  const basePackages = Array.isArray(coach.packages) && coach.packages.length > 0
    ? coach.packages
    : onlinePackages

  const packageMap = new Map()
  basePackages.forEach(p => {
    packageMap.set(p.id, {
      ...p,
      category: p.category || (String(p.id).startsWith('class_') ? 'in_person' : 'online'),
    })
  })
  inPersonClasses.forEach(cls => {
    if (!packageMap.has(cls.id)) {
      packageMap.set(cls.id, { ...cls, category: 'in_person' })
    }
  })
  const packages = Array.from(packageMap.values())

  const num = value => Number(value) || 0
  const stats = [
    onlineTrainees > 0 && {
      icon: 'sparkles',
      label: isFa ? 'کاربران غیرحضوری و مجازی' : 'Remote & Virtual Users',
      value: `+${toPersianDigits(onlineTrainees)} نفر`,
    },
    virtualUsersCount > 0 && {
      icon: 'personCircle',
      label: isFa ? 'کاربران مربی مجازی' : 'Virtual Coach Users',
      value: isFa ? `${toPersianDigits(virtualUsersCount)} نفر` : `${virtualUsersCount} users`,
    },
    num(coach.classesCount) > 0 && {
      icon: 'calendar',
      label: isFa ? 'کلاس‌های حضوری' : 'In-Person Classes',
      value: isFa ? `${toPersianDigits(num(coach.classesCount))} سانس` : `${num(coach.classesCount)} sessions`,
    },
    num(coach.experienceYears) > 0 && {
      icon: 'medal',
      label: isFa ? 'سابقه مربیگری' : 'Experience',
      value: isFa ? `${toPersianDigits(num(coach.experienceYears))} سال` : `${num(coach.experienceYears)} yrs`,
    },
    capacity > 0 && {
      icon: 'users',
      label: isFa ? 'ظرفیت پذیرش' : 'Intake Capacity',
      value: isFa ? `${toPersianDigits(capacity)} نفر` : `${capacity} seats`,
    },
  ].filter(Boolean)

  return {
    price, services, packages, onlinePackages, inPersonClasses, gallery, certificates, heroPhoto, specialtyChips, category,
    capacity, activeTrainees, onlineTrainees, virtualUsersCount, freeSeats, capacityFull, usedPct, stats
  }
}