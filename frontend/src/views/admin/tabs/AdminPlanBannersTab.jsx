import React, { useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_PLAN_BANNERS,
  BANNER_GRADIENTS,
  mergeBanners
} from '@domains/plan/index.js'
import { DEFAULT_COACH_PROMOS } from '@domains/coaching/lib/coach-promos.js'
import { DEFAULT_CATALOG_PROMO_BANNERS } from '@domains/exercises/lib/catalog-promo-banners.js'
import { DEFAULT_DIET_PROMO_BANNERS } from '@domains/nutrition/lib/diet/diet-promo-banners.js'
import AdminGymsHeroTab from './AdminGymsHeroTab.jsx'
import BannerAudienceCard from './banner-editor/BannerAudienceCard.jsx'

const AVAILABLE_ICONS = [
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

const PLAN_ACTIONS = [
  { label: 'لیست مربیان', action: 'route', target: '/coaches' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
  { label: 'آموزش‌های ویدیویی', action: 'route', target: '/video-courses' },
  { label: 'برنامه‌های آماده تمرینی', action: 'starter_plans', target: '' },
  { label: 'بانک حرکات ورزشی', action: 'route', target: '/library' },
]

const CATALOG_ACTIONS = [
  { label: 'بانک حرکات ورزشی', action: 'route', target: '/library' },
  { label: 'لیست مربیان', action: 'route', target: '/coaches' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
  { label: 'فعال‌سازی هوش مصنوعی', action: 'route', target: '/addons/ai_coach' },
]

const DIET_ACTIONS = [
  { label: 'لیست مربیان و پکیج‌ها', action: 'route', target: '/coaches' },
  { label: 'کالری‌شمار', action: 'route', target: '/calories' },
  { label: 'چالش‌های ۳۰ روزه', action: 'route', target: '/thirty-day-challenges' },
]

const PLACEMENTS = [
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

export default function AdminPlanBannersTab({ initialPlacement = 'plan' }) {
  const toast = useUI(s => s.toast)

  const [placement, setPlacement] = useState(
    PLACEMENTS.some(p => p.id === initialPlacement) ? initialPlacement : 'plan'
  )
  const meta = PLACEMENTS.find(p => p.id === placement) || PLACEMENTS[0]

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [banners, setBanners] = useState(meta.defaults || DEFAULT_PLAN_BANNERS)
  const [previewIdx, setPreviewIdx] = useState(0)
  const [editingSlide, setEditingSlide] = useState(null) // slide object or null

  // Fetch banners configuration for the selected page
  const loadBanners = async (placeId, pageMeta) => {
    try {
      setLoading(true)
      const res = await api(`/api/admin/plan-banners?placement=${placeId}`)
      setBanners(mergeBanners(pageMeta.defaults, res?.banners))
    } catch (err) {
      toast(err.message || `خطا در بارگذاری بنرهای ${pageMeta.label}`)
      setBanners(pageMeta.defaults)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (placement === 'gyms') {
      setLoading(false)
      return
    }
    loadBanners(placement, meta)
  }, [placement])

  const selectPlacement = id => {
    if (id === placement) return
    setPlacement(id)
    setEditingSlide(null)
    setPreviewIdx(0)
  }

  // Save banners to backend
  const handleSave = async () => {
    try {
      setSaving(true)
      const res = await api('/api/admin/plan-banners/save', {
        method: 'POST',
        body: JSON.stringify({ ...banners, placement }),
      })
      if (res?.ok) {
        toast(`تنظیمات بنرهای ${meta.label} با موفقیت ذخیره شد.`)
        setBanners(mergeBanners(meta.defaults, res.banners))
        setEditingSlide(null)
      }
    } catch (err) {
      toast(err.message || 'خطا در ذخیره بنرها')
    } finally {
      setSaving(false)
    }
  }

  // Reset to default banners
  const handleReset = () => {
    confirmSheet({
      title: `بازنشانی بنرهای ${meta.label}`,
      message: 'آیا از بازنشانی بنرها به حالت پیش‌فرض اولیه اطمینان دارید؟ تغییرات پس از ذخیره نهایی اعمال خواهند شد.',
      confirmText: 'بازنشانی به پیش‌فرض',
      onConfirm: () => {
        setBanners(meta.defaults)
        setPreviewIdx(0)
        setEditingSlide(null)
        toast('بنرها به مقادیر پیش‌فرض تغییر یافتند. جهت اعمال در سامانه، دکمه ذخیره را بزنید.')
      },
    })
  }

  // Update slide fields
  const handleSlideChange = (field, value) => {
    if (!editingSlide) return
    setEditingSlide(prev => ({ ...prev, [field]: value }))
  }

  // Save edited slide into banners list
  const handleSaveSlide = () => {
    if (!editingSlide) return
    if (!editingSlide.title?.trim()) {
      toast('عنوان بنر الزامی است.')
      return
    }

    setBanners(prev => {
      const exists = prev.slides.some(s => s.id === editingSlide.id)
      let updatedSlides
      if (exists) {
        updatedSlides = prev.slides.map(s => (s.id === editingSlide.id ? editingSlide : s))
      } else {
        updatedSlides = [...prev.slides, editingSlide]
      }
      return { ...prev, slides: updatedSlides }
    })
    setEditingSlide(null)
    toast('اسلاید بروزرسانی شد.')
  }

  // Toggle slide active status
  const toggleSlideActive = (id, e) => {
    e?.stopPropagation()
    setBanners(prev => ({
      ...prev,
      slides: prev.slides.map(s => (s.id === id ? { ...s, active: !s.active } : s)),
    }))
  }

  // Delete slide
  const handleDeleteSlide = (id, e) => {
    e?.stopPropagation()
    if (banners.slides.length <= 1) {
      toast('حداقل یک اسلاید باید در لیست باقی بماند.')
      return
    }
    const targetSlide = banners.slides.find(s => s.id === id)
    confirmSheet({
      title: `حذف بنر «${targetSlide?.title || 'اسلاید'}»`,
      message: 'آیا از حذف این بنر اطمینان دارید؟ این عمل پس از ذخیره نهایی در سامانه اعمال می‌شود.',
      confirmText: 'حذف اسلاید',
      onConfirm: () => {
        setBanners(prev => ({
          ...prev,
          slides: prev.slides.filter(s => s.id !== id),
        }))
        if (editingSlide?.id === id) setEditingSlide(null)
        setPreviewIdx(0)
        toast('بنر حذف شد.')
      },
    })
  }

  // Move slide up or down
  const moveSlide = (idx, direction, e) => {
    e?.stopPropagation()
    const targetIdx = idx + direction
    if (targetIdx < 0 || targetIdx >= banners.slides.length) return
    const newSlides = [...banners.slides]
    const temp = newSlides[idx]
    newSlides[idx] = newSlides[targetIdx]
    newSlides[targetIdx] = temp
    setBanners(prev => ({ ...prev, slides: newSlides }))
    setPreviewIdx(targetIdx)
  }

  // Add a new blank slide
  const handleAddNewSlide = () => {
    setEditingSlide({
      id: `banner_${Date.now()}`,
      active: true,
      ...meta.newSlide(),
    })
  }

  const placementTabs = (
    <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] w-fit">
      {PLACEMENTS.map(p => (
        <button
          key={p.id}
          type="button"
          onClick={() => selectPlacement(p.id)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all flex items-center gap-1.5 cursor-pointer ${
            placement === p.id
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-[var(--label-2)] hover:bg-[var(--surface-3)]'
          }`}
        >
          <Icon name={p.icon} size={13} />
          {p.label}
        </button>
      ))}
    </div>
  )

  if (placement === 'gyms') {
    return (
      <div className="flex flex-col gap-4 max-w-4xl font-sans text-start pb-12">
        {placementTabs}
        <AdminGymsHeroTab />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-start">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <span className="text-xs font-bold text-[var(--label-3)]">درحال دریافت بنرهای {meta.label}…</span>
      </div>
    )
  }

  const activeSlides = (banners.slides || []).filter(s => s.active !== false)
  const currentPreviewSlide = editingSlide || banners.slides[previewIdx] || banners.slides[0]
  const previewGrad = BANNER_GRADIENTS[currentPreviewSlide?.grad] || BANNER_GRADIENTS.indigo

  return (
    <div className="flex flex-col gap-6 max-w-4xl font-sans text-start pb-12">
      {placementTabs}

      {/* Header Info */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-black text-[var(--label)] flex items-center gap-2">
            <Icon name="sparkles" className="text-amber-500" size={20} />
            {meta.title}
          </h2>
          <p className="text-xs text-[var(--label-2)] mt-1 font-medium">
            {meta.desc}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl border border-[var(--sep)] hover:bg-[var(--surface-2)] text-[11px] font-bold text-[var(--label-2)] transition-all"
          >
            بازنشانی پیش‌فرض
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                درحال ذخیره…
              </>
            ) : (
              <>
                <Icon name="check" size={14} />
                ذخیره تغییرات بنرها
              </>
            )}
          </button>
        </div>
      </div>

      {/* Global Controls Card */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-4">
        <div className="text-xs font-black text-[var(--label)] border-b border-[var(--sep)] pb-2 flex items-center justify-between">
          <span>تنظیمات عمومی اسلایدر</span>
          <span className="text-[10px] text-[var(--label-3)] font-normal">
            تعداد کل بنرها: {toPersianDigits(banners.slides.length)} (فعال: {toPersianDigits(activeSlides.length)})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Master Enable Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div>
              <div className="text-xs font-bold text-[var(--label)]">نمایش اسلایدر در صفحه</div>
              <div className="text-[10px] text-[var(--label-3)] font-medium">فعال بودن کل کامپوننت</div>
            </div>
            <button
              type="button"
              onClick={() => setBanners(b => ({ ...b, enabled: !b.enabled }))}
              className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${
                banners.enabled ? 'bg-blue-600' : 'bg-[var(--surface-3)] border border-[var(--sep)]'
              }`}
              aria-pressed={banners.enabled}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  banners.enabled ? 'start-5.5' : 'start-0.5'
                }`}
              />
            </button>
          </div>

          {/* Autoplay Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div>
              <div className="text-xs font-bold text-[var(--label)]">چرخش خودکار (Autoplay)</div>
              <div className="text-[10px] text-[var(--label-3)] font-medium">جابجایی خودکار اسلایدها</div>
            </div>
            <button
              type="button"
              onClick={() => setBanners(b => ({ ...b, autoPlay: !b.autoPlay }))}
              className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${
                banners.autoPlay ? 'bg-blue-600' : 'bg-[var(--surface-3)] border border-[var(--sep)]'
              }`}
              aria-pressed={banners.autoPlay}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  banners.autoPlay ? 'start-5.5' : 'start-0.5'
                }`}
              />
            </button>
          </div>

          {/* Interval Input */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div>
              <div className="text-xs font-bold text-[var(--label)]">مدت هر اسلاید (ثانیه)</div>
              <div className="text-[10px] text-[var(--label-3)] font-medium">توقف قبل از اسلاید بعدی</div>
            </div>
            <input
              type="number"
              min="3"
              max="20"
              step="0.5"
              value={((banners.interval || 6500) / 1000).toString()}
              onChange={e => {
                const val = parseFloat(e.target.value) || 6.5
                setBanners(b => ({ ...b, interval: Math.round(val * 1000) }))
              }}
              className="w-16 px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-center text-xs font-bold text-[var(--label)]"
            />
          </div>
        </div>
      </div>

      {/* Audience gate: only this placement (the diet page) branches on the viewer's diet state */}
      {meta.audience && (
        <BannerAudienceCard
          audience={banners.audience}
          onChange={(id, checked) =>
            setBanners(prev => ({ ...prev, audience: { ...(prev.audience || {}), [id]: checked } }))
          }
        />
      )}

      {/* Live Preview Section */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
            <Icon name="sparkles" size={14} className="text-blue-500" />
            {meta.previewLabel}
            {editingSlide && (
              <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md">
                درحال ویرایش اسلاید
              </span>
            )}
          </span>

          <div className="flex items-center gap-1">
            {banners.slides.map((s, idx) => (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => {
                  setPreviewIdx(idx)
                  if (editingSlide && editingSlide.id !== s.id) {
                    setEditingSlide(null)
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  (editingSlide?.id === s.id || (!editingSlide && previewIdx === idx))
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                اسلاید {toPersianDigits(idx + 1)}
              </button>
            ))}
          </div>
        </div>

        {/* Live Banner Card */}
        {currentPreviewSlide && (
          <div
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg p-5 text-white transition-all duration-300 min-h-[160px] flex flex-col justify-between"
            style={{
              boxShadow: `0 12px 28px -8px ${previewGrad.glow}`,
            }}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${previewGrad.bg}`} />
            <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute -left-3 bottom-0 translate-y-3 opacity-15 pointer-events-none scale-150 rotate-[-12deg]">
              <Icon name={currentPreviewSlide.icon || 'dumbbell'} size={140} />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {currentPreviewSlide.tag && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full border backdrop-blur-md ${previewGrad.badge}`}
                  >
                    <Icon name={currentPreviewSlide.icon || 'sparkles'} size={12} />
                    {currentPreviewSlide.tag}
                  </span>
                )}
                {currentPreviewSlide.badge && (
                  <span className="inline-flex items-center text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/20">
                    {currentPreviewSlide.badge}
                  </span>
                )}
              </div>

              {!currentPreviewSlide.active && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/80 text-white">
                  غیرفعال
                </span>
              )}
            </div>

            <div className="relative z-10 my-3 max-w-[80%] text-start">
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white mb-1 drop-shadow-xs">
                {currentPreviewSlide.title || 'عنوان بنر'}
              </h3>
              <p className="text-xs text-white/90 font-medium leading-relaxed line-clamp-2">
                {currentPreviewSlide.subtitle || 'توضیحات بنر'}
              </p>
            </div>

            {meta.supportsCta && (
              <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
                <div
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black shadow-md ${previewGrad.btn}`}
                >
                  <span>{currentPreviewSlide.ctaText || 'مشاهده'}</span>
                  <Icon name="arrowLeft" size={13} />
                </div>

                <span className="text-[10px] text-white/70 font-mono">
                  اکشن: {currentPreviewSlide.ctaAction} {currentPreviewSlide.ctaTarget ? `(${currentPreviewSlide.ctaTarget})` : ''}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Slide Editor Form (if editing) */}
      {editingSlide ? (
        <div className="p-5 rounded-2xl bg-[var(--surface)] border-2 border-blue-500/40 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h3 className="text-sm font-black text-[var(--label)]">
                ویرایش اسلاید: {editingSlide.title || 'اسلاید بدون عنوان'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="text-xs text-[var(--label-3)] hover:text-[var(--label)] font-bold px-2 py-1"
            >
              انصراف
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-[var(--label)] mb-1">
                عنوان اصلی بنر *
              </label>
              <input
                type="text"
                value={editingSlide.title}
                onChange={e => handleSlideChange('title', e.target.value)}
                placeholder="مثال: هدفت رو به مربی حرفه‌ای بسپار"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {/* Tag */}
            {meta.supportsTag && (
              <div>
                <label className="block text-xs font-bold text-[var(--label)] mb-1">
                  تگ بالای بنر
                </label>
                <input
                  type="text"
                  value={editingSlide.tag || ''}
                  onChange={e => handleSlideChange('tag', e.target.value)}
                  placeholder="مثال: مربیان رسمی و تخصصی"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {/* Subtitle */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-1">
                توضیحات و متن معرفی
              </label>
              <textarea
                rows={2}
                value={editingSlide.subtitle || ''}
                onChange={e => handleSlideChange('subtitle', e.target.value)}
                placeholder="متن جذاب و ترغیب‌کننده برای کاربر..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-medium leading-relaxed focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {/* Badge */}
            {meta.supportsBadge && (
              <div>
                <label className="block text-xs font-bold text-[var(--label)] mb-1">
                  نشانک ویژه (اختیاری)
                </label>
                <input
                  type="text"
                  value={editingSlide.badge || ''}
                  onChange={e => handleSlideChange('badge', e.target.value)}
                  placeholder="مثال: برنامه اختصاصی یا ۳۰ روزه"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {meta.bilingual && (
              <>
                {meta.supportsTag && (
                  <div>
                    <label className="block text-xs font-bold text-[var(--label)] mb-1">
                      Tag (English)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={editingSlide.tagEn || ''}
                      onChange={e => handleSlideChange('tagEn', e.target.value)}
                      placeholder="e.g. BioPad coaches"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    Title (English)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingSlide.titleEn || ''}
                    onChange={e => handleSlideChange('titleEn', e.target.value)}
                    placeholder="e.g. Federation-certified coaches"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    Subtitle (English)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingSlide.subtitleEn || ''}
                    onChange={e => handleSlideChange('subtitleEn', e.target.value)}
                    placeholder="e.g. Every listed coach is certified..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-medium focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </>
            )}

            {meta.supportsCta && (
              <>
                {/* Button Text */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    متن دکمه اقدام (CTA)
                  </label>
                  <input
                    type="text"
                    value={editingSlide.ctaText || ''}
                    onChange={e => handleSlideChange('ctaText', e.target.value)}
                    placeholder="مثال: مشاهده لیست مربیان"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                {/* Action Type */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    نوع اکشن با کلیک دکمه
                  </label>
                  <select
                    value={editingSlide.ctaAction}
                    onChange={e => handleSlideChange('ctaAction', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden"
                  >
                    <option value="route">انتقال به صفحه داخل اپ (Route)</option>
                    <option value="starter_plans">باز کردن برگه برنامه‌های آماده تمرینی</option>
                    <option value="external_url">لینک خارجی به وبسایت دیگر</option>
                  </select>
                </div>

                {/* Action Target */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    مقصد اکشن / مسیر (Route Path یا URL)
                  </label>
                  <input
                    type="text"
                    value={editingSlide.ctaTarget || ''}
                    disabled={editingSlide.ctaAction === 'starter_plans'}
                    onChange={e => handleSlideChange('ctaTarget', e.target.value)}
                    placeholder={editingSlide.ctaAction === 'route' ? 'مثال: /coaches یا /thirty-day-challenges' : 'https://...'}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-mono disabled:opacity-40 focus:outline-hidden"
                  />
                </div>

                {/* Quick Action Presets */}
                <div className="sm:col-span-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10.5px] font-bold text-[var(--label-3)]">مسیرهای سریع آماده:</span>
                  {meta.actions.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        handleSlideChange('ctaAction', preset.action)
                        handleSlideChange('ctaTarget', preset.target)
                      }}
                      className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] font-bold text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Theme Gradient Selector */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-2">
                تم رنگی گرادیانت بنر
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {Object.entries(BANNER_GRADIENTS).map(([key, grad]) => {
                  const isSelected = editingSlide.grad === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSlideChange('grad', key)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/10 shadow-xs ring-2 ring-blue-500/30'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${grad.bg} shadow-xs`} />
                      <span className="text-[10px] font-bold text-[var(--label)]">{grad.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Icon Selector */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-2">
                آیکون و نماد بنر
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {AVAILABLE_ICONS.map(ic => {
                  const isSelected = editingSlide.icon === ic.id
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => handleSlideChange('icon', ic.id)}
                      className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/15 text-blue-600 ring-1 ring-blue-500/30'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <Icon name={ic.id} size={14} />
                      <span>{ic.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:bg-[var(--surface-2)]"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSaveSlide}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1"
            >
              <Icon name="check" size={14} />
              ثبت تغییرات این اسلاید
            </button>
          </div>
        </div>
      ) : null}

      {/* Slides List Card */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
          <span className="text-xs font-black text-[var(--label)]">
            فهرست اسلایدهای فعال و مدیریت ترتیب
          </span>
          <button
            type="button"
            onClick={handleAddNewSlide}
            className="px-3 py-1 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 border border-blue-600/20 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
          >
            <Icon name="plus" size={13} />
            افزودن اسلاید جدید
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {banners.slides.map((slide, idx) => {
            const grad = BANNER_GRADIENTS[slide.grad] || BANNER_GRADIENTS.indigo
            const isEditing = editingSlide?.id === slide.id

            return (
              <div
                key={slide.id || idx}
                onClick={() => {
                  setPreviewIdx(idx)
                  setEditingSlide(slide)
                }}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  isEditing
                    ? 'border-blue-500 bg-blue-500/5 shadow-xs'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {/* Left (Order + Icon + Details) */}
                <div className="flex items-center gap-3">
                  {/* Order reordering buttons */}
                  <div className="flex flex-col gap-0.5" onClick={e => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={e => moveSlide(idx, -1, e)}
                      className="p-1 rounded hover:bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] disabled:opacity-20 cursor-pointer"
                      title="حرکت به بالا"
                    >
                      <Icon name="chevronUp" size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === banners.slides.length - 1}
                      onClick={e => moveSlide(idx, 1, e)}
                      className="p-1 rounded hover:bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] disabled:opacity-20 cursor-pointer"
                      title="حرکت به پایین"
                    >
                      <Icon name="chevronDown" size={12} />
                    </button>
                  </div>

                  {/* Visual Theme Pill */}
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-r ${grad.bg} flex items-center justify-center text-white shadow-xs shrink-0`}
                  >
                    <Icon name={slide.icon || 'dumbbell'} size={18} />
                  </div>

                  {/* Text details */}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[var(--label)]">
                        {slide.title}
                      </span>
                      {slide.tag && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/10 dark:bg-white/5 text-[var(--label-2)] border border-[var(--sep)]">
                          {slide.tag}
                        </span>
                      )}
                      {!slide.active && (
                        <span className="text-[10px] font-bold text-rose-500">
                          (غیرفعال)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--label-3)] font-medium mt-0.5 line-clamp-1">
                      {slide.subtitle || 'بدون توضیحات'}
                    </div>
                  </div>
                </div>

                {/* Right (Actions & Active Toggle) */}
                <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                  {/* Active Toggle */}
                  <button
                    type="button"
                    onClick={e => toggleSlideActive(slide.id, e)}
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold transition-all cursor-pointer ${
                      slide.active
                        ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/25'
                        : 'bg-rose-500/15 text-rose-600 border border-rose-500/25'
                    }`}
                  >
                    {slide.active ? 'فعال' : 'غیرفعال'}
                  </button>

                  {/* Edit button */}
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewIdx(idx)
                      setEditingSlide(slide)
                    }}
                    className="p-1.5 rounded-lg hover:bg-[var(--surface)] text-[var(--label-2)] hover:text-blue-600 cursor-pointer"
                    title="ویرایش اسلاید"
                  >
                    <Icon name="pencil" size={14} />
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={e => handleDeleteSlide(slide.id, e)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--label-3)] hover:text-rose-500 cursor-pointer"
                    title="حذف اسلاید"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
