import { DEFAULT_PLAN_BANNERS } from '@domains/plan/index.js'
import { DEFAULT_COACH_PROMOS } from '@domains/coaching/lib/coach-promos.js'
import { DEFAULT_CATALOG_PROMO_BANNERS } from '@domains/exercises/lib/catalog-promo-banners.js'
import { DEFAULT_DIET_PROMO_BANNERS } from '@domains/nutrition/lib/diet/diet-promo-banners.js'

export const AVAILABLE_ICONS = [
  { id: 'dumbbell', label: 'دمبل' },
  { id: 'trophy', label: 'کاپ و چالش' },
  { id: 'clipboard', label: 'برنامه و روتین' },
  { id: 'sparkles', label: 'ستاره و درخشش' },
  { id: 'star', label: 'ستاره' },
  { id: 'flame', label: 'آتش و کالری' },
  { id: 'bolt', label: 'صاعقه و سرعت' },
  { id: 'crown', label: 'تاج و ویژه' },
  { id: 'gift', label: 'هدیه' },
  { id: 'rocket', label: 'موشک' },
  { id: 'activity', label: 'فعالیت' },
  { id: 'video', label: 'ویدیو و آموزش' },
  { id: 'apple', label: 'رژیم و تغذیه' },
]

export const PLAN_ACTIONS = [
  { label: 'لیست مربیان', action: 'route', target: '/coaches' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
  { label: 'آموزش‌های ویدیویی', action: 'route', target: '/video-courses' },
  { label: 'برنامه‌های آماده تمرینی', action: 'starter_plans', target: '' },
  { label: 'بانک حرکات ورزشی', action: 'route', target: '/library' },
]

export const CATALOG_ACTIONS = [
  { label: 'بانک حرکات ورزشی', action: 'route', target: '/library' },
  { label: 'لیست مربیان', action: 'route', target: '/coaches' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
  { label: 'فعال‌سازی هوش مصنوعی', action: 'route', target: '/addons/ai_coach' },
]

export const DIET_ACTIONS = [
  { label: 'لیست مربیان و پکیج‌ها', action: 'route', target: '/coaches' },
  { label: 'کالری‌شمار', action: 'route', target: '/calories' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
]

export const PLACEMENTS = [
  {
    id: 'plan',
    label: 'صفحه برنامه (Plan)',
    icon: 'clipboard',
    defaults: DEFAULT_PLAN_BANNERS,
    title: 'مدیریت بنرهای اسلایدی صفحه برنامه (Plan)',
    desc: 'تنظیم بنرهای تبلیغاتی و تشویقی برای معرفی مربیان، چالش‌های ۳۰ روزه و روتین‌های آماده ورزشی',
    previewLabel: 'پیش‌نمایش زنده در صفحه برنامه',
    supportsTag: true,
    supportsBadge: true,
    supportsCta: true,
    actions: PLAN_ACTIONS,
    newSlide: () => ({
      tag: 'پیشنهاد جدید',
      badge: 'ویژه',
      title: 'عنوان بنر جدید',
      subtitle: 'توضیحات جذاب و خلاصه درباره این پیشنهاد یا برنامه...',
      ctaText: 'مشاهده جزئیات',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'sparkles',
      grad: 'indigo',
    }),
  },
  {
    id: 'diet',
    label: 'صفحه رژیم',
    icon: 'apple',
    defaults: DEFAULT_DIET_PROMO_BANNERS,
    title: 'مدیریت بنر تبلیغاتی صفحه رژیم',
    desc: 'بنر معرفی پکیج رژیم و مربیان اختصاصی در بالای صفحه رژیم؛ با تعیین اینکه در کدام وضعیت‌ها (بدون رژیم، رژیم شخصی یا رژیم مربی) دیده شود.',
    previewLabel: 'پیش‌نمایش زنده در صفحه رژیم',
    supportsTag: true,
    supportsBadge: true,
    supportsCta: true,
    audience: true,
    actions: DIET_ACTIONS,
    newSlide: () => ({
      tag: 'رژیم اختصاصی با مربی',
      badge: 'پکیج رژیم + تمرین',
      title: 'رژیم غذایی‌ات را به مربی رسمی بسپار',
      subtitle: 'برنامه غذایی متناسب با بدن، سابقه تمرینی و هدفت را از مربی تاییدشده بگیر...',
      ctaText: 'درخواست پکیج از مربی',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'apple',
      grad: 'emerald',
    }),
  },
  {
    id: 'coaches',
    label: 'صفحه مربیان',
    icon: 'dumbbell',
    defaults: DEFAULT_COACH_PROMOS,
    title: 'مدیریت بنرهای اسلایدی صفحه مربیان',
    desc: 'اسلایدهای بالای فهرست مربیان اختصاصی؛ متن فارسی و انگلیسی، رنگ و آیکون هر اسلاید قابل ویرایش است.',
    previewLabel: 'پیش‌نمایش زنده در صفحه مربیان',
    supportsTag: true,
    supportsBadge: false,
    supportsCta: false,
    bilingual: true,
    actions: [],
    newSlide: () => ({
      tag: 'مربیان بیوپاد',
      tagEn: 'BioPad coaches',
      title: 'عنوان اسلاید جدید',
      titleEn: 'New slide title',
      subtitle: 'توضیح کوتاه درباره این بخش از خدمات مربیگری...',
      subtitleEn: 'A short line about this part of coaching...',
      icon: 'dumbbell',
      grad: 'amber',
    }),
  },
  {
    id: 'catalog',
    label: 'کاتالوگ حرکات',
    icon: 'barbell',
    defaults: DEFAULT_CATALOG_PROMO_BANNERS,
    title: 'مدیریت بنرهای اسلایدی کاتالوگ حرکات',
    desc: 'بنرهای معرفی بانک حرکات، چالش‌ها و دستیار هوشمند در بالای صفحه کاتالوگ تمارین.',
    previewLabel: 'پیش‌نمایش زنده در کاتالوگ حرکات',
    supportsTag: false,
    supportsBadge: false,
    supportsCta: true,
    actions: CATALOG_ACTIONS,
    newSlide: () => ({
      title: 'عنوان بنر جدید کاتالوگ',
      subtitle: 'توضیح کوتاه درباره این پیشنهاد...',
      ctaText: 'مشاهده جزئیات',
      ctaAction: 'route',
      ctaTarget: '/library',
      icon: 'video',
      grad: 'indigo',
    }),
  },
  {
    id: 'gyms',
    label: 'باشگاه‌های همکار',
    icon: 'tag',
  },
]
