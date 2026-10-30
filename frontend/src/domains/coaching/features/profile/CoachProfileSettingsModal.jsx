import { useMemo, useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import {
  certificatesToText,
  galleryToText,
  normalizeCertificates,
  normalizeGallery,
  parseCertificatesText,
  parseGalleryText,
} from '@domains/coaching/lib/coach-media.js'

export const PRODUCT_CATEGORIES = [
  { id: 'workout', label: 'برنامه تمرینی' },
  { id: 'diet', label: 'رژیم غذایی و مکمل' },
  { id: 'combo', label: 'پکیج ترکیبی تمرین و تغذیه' },
  { id: 'private_session', label: 'جلسه تمرینی خصوصی (آنلاین/حضوری)' },
  { id: 'vip', label: 'کوچینگ VIP و پایش اختصاصی' },
  { id: 'corrective', label: 'حرکات اصلاحی و توانبخشی' },
  { id: 'consultation', label: 'مشاوره آنلاین' },
]

export default function CoachProfileSettingsModal({
  coach,
  isOpen,
  onClose,
  onCoachUpdated,
  toast,
}) {
  if (!isOpen || !coach) return null

  // Active Tab: 'profile' | 'packages' | 'history'
  const [activeTab, setActiveTab] = useState('packages')

  // Profile Fields
  const [photoUrl, setPhotoUrl] = useState(coach.photoUrl || coach.avatarUrl || '')
  const [bio, setBio] = useState(coach.bio || '')
  const [specialty, setSpecialty] = useState(coach.specialty || '')
  const [galleryText, setGalleryText] = useState(() => galleryToText(coach.gallery))
  const [certificatesText, setCertificatesText] = useState(() => certificatesToText(coach.certificates))
  const galleryPreview = useMemo(() => parseGalleryText(galleryText), [galleryText])
  const certificatesPreview = useMemo(() => parseCertificatesText(certificatesText), [certificatesText])
  const [instagram, setInstagram] = useState(coach.instagram || '')
  const [telegram, setTelegram] = useState(coach.telegram || '')
  const [whatsapp, setWhatsapp] = useState(coach.whatsapp || '')
  const [bale, setBale] = useState(coach.bale || '')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach.showInDedicatedSheet !== false)

  // Packages / Products State
  const initialPackages = () => {
    if (Array.isArray(coach.packages) && coach.packages.length > 0) {
      return coach.packages.map((p, idx) => ({
        id: p.id || `pkg_${idx + 1}`,
        name: p.name || p.title || 'پکیج تمرینی',
        description: p.description || p.desc || '',
        category: p.category || (idx === 0 ? 'private_session' : idx === 1 ? 'combo' : 'vip'),
        price: Number(p.price) || 0,
        discount: Number(p.discount) || 0,
        discountActive: p.discountActive !== undefined ? Boolean(p.discountActive) : (Number(p.discount) > 0),
        active: p.active !== false,
        period: p.period || 'ماهانه',
      }))
    }
    // Fallback default products based on existing pricing fields
    return [
      {
        id: 'single_session',
        name: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
        description: 'آنالیز بیومکانیک و اجرای اصلاحی حرکات زیر نظر مربی',
        category: 'private_session',
        price: Number(coach.sessionPrice) || 400000,
        discount: 0,
        discountActive: false,
        active: true,
        period: 'هر جلسه',
      },
      {
        id: 'monthly_plan',
        name: 'پکیج ماهانه برنامه تمرینی و تغذیه',
        description: 'برنامه اختصاصی هایپرتروفی بر مبنای تیپ بدنی + رژیم ماکروشمار',
        category: 'combo',
        price: Number(coach.monthlyPackagePrice) || 1400000,
        discount: 0,
        discountActive: false,
        active: true,
        period: 'ماهانه',
      },
      {
        id: 'vip_coaching',
        name: 'کوچینگ VIP تمام‌عیار بیوپاد',
        description: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم با استاد',
        category: 'vip',
        price: Number(coach.vipPackagePrice) || 2800000,
        discount: 0,
        discountActive: false,
        active: true,
        period: 'ماهانه',
      },
    ]
  }

  const [packages, setPackages] = useState(initialPackages)

  // Product Form State (for Add / Edit)
  const [isProductFormOpen, setIsProductFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formCategory, setFormCategory] = useState('workout')
  const [formPrice, setFormPrice] = useState('')
  const [formDiscount, setFormDiscount] = useState('0')
  const [formDiscountActive, setFormDiscountActive] = useState(false)
  const [formProductActive, setFormProductActive] = useState(true)

  // Subscription History State
  const [subscriptions, setSubscriptions] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all') // 'all' | 'active' | 'pending' | 'expired'
  const [historySearch, setHistorySearch] = useState('')

  const [saving, setSaving] = useState(false)

  // Load Subscriptions History
  const loadSubscriptions = async () => {
    try {
      setLoadingHistory(true)
      const res = await api(`/api/coach/subscriptions?coachId=${encodeURIComponent(coach.id)}`)
      if (res?.subscriptions) {
        setSubscriptions(res.subscriptions)
      }
    } catch {
      // Fallback display if network fails
      setSubscriptions([
        {
          id: 'sub_demo_1',
          traineeName: 'امیرحسین رضایی',
          traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
          packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
          originalPrice: 1400000,
          discount: 200000,
          finalPrice: 1200000,
          status: 'active',
          startDate: '۱۴۰۴/۱۱/۰۱',
          endDate: '۱۴۰۴/۱۲/۰۱',
          createdAt: new Date().toISOString(),
        },
      ])
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'history') {
      loadSubscriptions()
    }
  }, [activeTab, coach.id])

  // Open Form for Adding New Product
  const handleOpenAddProduct = () => {
    setEditingProductId(null)
    setFormName('')
    setFormDescription('')
    setFormCategory('workout')
    setFormPrice('')
    setFormDiscount('0')
    setFormDiscountActive(false)
    setFormProductActive(true)
    setIsProductFormOpen(true)
  }

  // Open Form for Editing Existing Product
  const handleOpenEditProduct = (pkg) => {
    setEditingProductId(pkg.id)
    setFormName(pkg.name || '')
    setFormDescription(pkg.description || '')
    setFormCategory(pkg.category || 'workout')
    setFormPrice(String(pkg.price || ''))
    setFormDiscount(String(pkg.discount || '0'))
    setFormDiscountActive(Boolean(pkg.discountActive))
    setFormProductActive(pkg.active !== false)
    setIsProductFormOpen(true)
  }

  // Save Product to Local State List
  const handleSaveProductForm = (e) => {
    e.preventDefault()
    if (!formName.trim()) {
      toast?.('لطفاً نام محصول را وارد کنید.')
      return
    }
    const priceNum = Math.max(0, Number(formPrice) || 0)
    const discountNum = Math.max(0, Number(formDiscount) || 0)

    if (editingProductId) {
      // Update
      setPackages(prev =>
        prev.map(p =>
          p.id === editingProductId
            ? {
                ...p,
                name: formName.trim(),
                description: formDescription.trim(),
                category: formCategory,
                price: priceNum,
                discount: discountNum,
                discountActive: formDiscountActive,
                active: formProductActive,
              }
            : p
        )
      )
      toast?.('محصول بروزرسانی شد.')
    } else {
      // Add New
      const newPkg = {
        id: `pkg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: formName.trim(),
        description: formDescription.trim(),
        category: formCategory,
        price: priceNum,
        discount: discountNum,
        discountActive: formDiscountActive,
        active: formProductActive,
        period: formCategory === 'private_session' ? 'هر جلسه' : 'ماهانه',
      }
      setPackages(prev => [...prev, newPkg])
      toast?.('محصول جدید اضافه شد.')
    }

    setIsProductFormOpen(false)
  }

  // Delete Product
  const handleDeleteProduct = (id, name) => {
    if (!confirm(`آیا از حذف محصول «${name}» اطمینان دارید؟`)) return
    setPackages(prev => prev.filter(p => p.id !== id))
    toast?.('محصول حذف شد.')
  }

  // Toggle Product Active Status
  const handleToggleProductActive = (id) => {
    setPackages(prev =>
      prev.map(p => (p.id === id ? { ...p, active: !p.active } : p))
    )
  }

  // Final Save to Backend API
  const handleSaveAll = async () => {
    setSaving(true)
    try {
      // Derive sessionPrice, monthlyPackagePrice, vipPackagePrice for compatibility
      const sessionPkg = packages.find(p => p.id === 'single_session' || p.category === 'private_session')
      const monthlyPkg = packages.find(p => p.id === 'monthly_plan' || p.category === 'combo')
      const vipPkg = packages.find(p => p.id === 'vip_coaching' || p.category === 'vip')

      const res = await api('/api/coach/profile', {
        method: 'POST',
        body: JSON.stringify({
          coachId: coach.id,
          photoUrl: photoUrl.trim(),
          bio: bio.trim(),
          specialty: specialty.trim(),
          gallery: normalizeGallery(galleryPreview),
          certificates: normalizeCertificates(certificatesPreview),
          instagram: instagram.trim(),
          telegram: telegram.trim(),
          whatsapp: whatsapp.trim(),
          bale: bale.trim(),
          sessionPrice: sessionPkg ? sessionPkg.price : (Number(coach.sessionPrice) || 400000),
          monthlyPackagePrice: monthlyPkg ? monthlyPkg.price : (Number(coach.monthlyPackagePrice) || 1400000),
          vipPackagePrice: vipPkg ? vipPkg.price : (Number(coach.vipPackagePrice) || 2800000),
          showInDedicatedSheet,
          packages,
        }),
      })

      if (res?.ok) {
        toast?.('پروفایل، محصولات و تعرفه‌ها با موفقیت ذخیره شدند.')
        onCoachUpdated?.(res.coach)
        onClose()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در ذخیره اطلاعات مربی')
    } finally {
      setSaving(false)
    }
  }

  // Filter Subscriptions
  const filteredSubscriptions = subscriptions.filter(s => {
    if (historyFilter !== 'all' && s.status !== historyFilter) return false
    if (historySearch.trim()) {
      const q = historySearch.toLowerCase()
      const match =
        s.traineeName?.toLowerCase().includes(q) ||
        s.packageName?.toLowerCase().includes(q) ||
        s.traineePhone?.includes(q)
      if (!match) return false
    }
    return true
  })

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-[620px] max-h-[92vh] overflow-y-auto no-scrollbar bg-[var(--surface-card)] rounded-3xl p-4 sm:p-6 border border-black/10 dark:border-white/10 shadow-2xl space-y-4 text-start font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--sep)]">
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="pencil" size={16} />
              <span>تنظیمات پروفایل و تعرفه‌های مربی</span>
            </h3>
            <div className="text-xs text-[var(--label-3)] mt-0.5">
              مدیریت حساب، شخصی‌سازی پکیج‌ها و محصولات، و تاریخچه اشتراک‌ها
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'packages'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="star" size={14} />
            <span>محصولات و پکیج‌ها ({toPersianDigits(packages.length)})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="clock" size={14} />
            <span>تاریخچه اشتراک‌ها</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="personCircle" size={14} />
            <span>اطلاعات پروفایل</span>
          </button>
        </div>

        {/* TAB 1: PACKAGES & PRODUCTS MANAGEMENT */}
        {activeTab === 'packages' && (
          <div className="space-y-4">
            {/* Top Action Bar */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
              <div>
                <div className="text-xs font-black text-[var(--label)]">
                  محصولات و پکیج‌های مربیگری
                </div>
                <div className="text-[11px] text-[var(--label-3)] mt-0.5">
                  تعریف تعرفه‌ها، درصد یا مبلغ تخفیف و فعال‌سازی مستقیم در صفحه شاگردان
                </div>
              </div>
              <button
                type="button"
                onClick={handleOpenAddProduct}
                className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs flex items-center gap-1.5 transition-all shrink-0"
              >
                <Icon name="plus" size={14} />
                <span>افزودن محصول</span>
              </button>
            </div>

            {/* Product Add / Edit Modal Sheet or Inline Form */}
            {isProductFormOpen && (
              <form
                onSubmit={handleSaveProductForm}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border-2 border-amber-500/50 space-y-3.5 shadow-md"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
                  <div className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Icon name={editingProductId ? 'pencil' : 'plus'} size={14} />
                    <span>{editingProductId ? 'ویرایش محصول' : 'افزودن محصول جدید'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsProductFormOpen(false)}
                    className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
                  >
                    بستن
                  </button>
                </div>

                {/* 1. نام محصول */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    نام محصول <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="نام محصول را وارد کنید"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                {/* 2. توضیحات محصول */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    توضیحات محصول
                  </label>
                  <textarea
                    rows={2}
                    value={formDescription}
                    onChange={e => setFormDescription(e.target.value)}
                    placeholder="توضیحات محصول را وارد کنید"
                    className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                  />
                </div>

                {/* 3. دسته بندی */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
                  >
                    {PRODUCT_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4 & 5. قیمت و تخفیف */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                      قیمت (تومان)
                    </label>
                    <input
                      type="number"
                      step="10000"
                      min="0"
                      value={formPrice}
                      onChange={e => setFormPrice(e.target.value)}
                      placeholder="مثال: ۱۲۰۰۰۰۰"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
                    />
                    {formPrice && (
                      <div className="text-[10.5px] text-[var(--label-3)] mt-1">
                        معادل: {formatToman(formPrice)} تومان
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                      تخفیف (تومان)
                    </label>
                    <input
                      type="number"
                      step="10000"
                      min="0"
                      value={formDiscount}
                      onChange={e => setFormDiscount(e.target.value)}
                      placeholder="مثال: ۲۰۰۰۰۰"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
                    />
                    {formDiscount && Number(formDiscount) > 0 && (
                      <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 mt-1">
                        تخفیف: {formatToman(formDiscount)} تومان
                      </div>
                    )}
                  </div>
                </div>

                {/* 6. فعال سازی تخفیف */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
                  <div>
                    <div className="text-xs font-black text-[var(--label)]">فعال‌سازی تخفیف</div>
                    <div className="text-[10px] text-[var(--label-3)]">
                      اعمال تخفیف روی قیمت اصلی و نمایش برچسب تخفیف در اپلیکیشن
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormDiscountActive(!formDiscountActive)}
                    className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
                      formDiscountActive ? 'bg-amber-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                  </button>
                </div>

                {/* 7. فعال سازی محصول */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
                  <div>
                    <div className="text-xs font-black text-[var(--label)]">فعال‌سازی محصول</div>
                    <div className="text-[10px] text-[var(--label-3)]">
                      نمایش در لیست پکیج‌های قابل خرید برای شاگردان
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormProductActive(!formProductActive)}
                    className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
                      formProductActive ? 'bg-emerald-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                  </button>
                </div>

                {/* Final Price Preview */}
                {formPrice && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--label-2)]">مبلغ پرداختی نهایی شاگرد:</span>
                    <span className="font-black text-amber-600 dark:text-amber-400 font-mono text-sm">
                      {formatToman(
                        formDiscountActive
                          ? Math.max(0, (Number(formPrice) || 0) - (Number(formDiscount) || 0))
                          : Number(formPrice) || 0
                      )}{' '}
                      تومان
                    </span>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all"
                  >
                    {editingProductId ? 'بروزرسانی محصول' : 'ثبت و افزودن به لیست'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsProductFormOpen(false)}
                    className="py-2 px-3 rounded-xl bg-[var(--surface-card)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            )}

            {/* Products List */}
            <div className="space-y-2.5">
              {packages.length === 0 ? (
                <div className="text-center py-8 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
                  هیچ محصولی تعریف نشده است. با استفاده از دکمه «افزودن محصول» پکیج خود را بسازید.
                </div>
              ) : (
                packages.map((pkg, idx) => {
                  const catInfo = PRODUCT_CATEGORIES.find(c => c.id === pkg.category) || { label: 'پکیج تمرینی' }
                  const hasDiscount = Boolean(pkg.discountActive) && Number(pkg.discount) > 0
                  const finalPrice = hasDiscount ? Math.max(0, pkg.price - pkg.discount) : pkg.price

                  return (
                    <div
                      key={pkg.id || idx}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        pkg.active !== false
                          ? 'bg-[var(--surface-2)] border-[var(--sep)]'
                          : 'bg-[var(--surface-2)]/50 border-dashed border-[var(--sep)] opacity-70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-[var(--label)]">
                              {pkg.name}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                              {catInfo.label}
                            </span>
                            {pkg.active !== false ? (
                              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                فعال
                              </span>
                            ) : (
                              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-stone-500/15 text-[var(--label-3)]">
                                غیرفعال
                              </span>
                            )}
                          </div>

                          {pkg.description && (
                            <div className="text-[11px] text-[var(--label-3)] line-clamp-2">
                              {pkg.description}
                            </div>
                          )}

                          {/* Pricing Display */}
                          <div className="flex items-center gap-2 pt-1 font-mono">
                            {hasDiscount ? (
                              <>
                                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                                  {formatToman(finalPrice)} تومان
                                </span>
                                <span className="text-[10px] text-[var(--label-3)] line-through">
                                  {formatToman(pkg.price)}
                                </span>
                                <span className="text-[9.5px] font-bold text-amber-500 bg-amber-500/10 px-1 rounded">
                                  تخفیف: {formatToman(pkg.discount)}
                                </span>
                              </>
                            ) : (
                              <span className="text-xs font-black text-[var(--label)]">
                                {formatToman(pkg.price)} تومان
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Product Action Controls */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Toggle Active Button */}
                          <button
                            type="button"
                            onClick={() => handleToggleProductActive(pkg.id)}
                            className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                              pkg.active !== false
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600'
                                : 'bg-[var(--surface-3)] border-[var(--sep)] text-[var(--label-3)]'
                            }`}
                            title={pkg.active !== false ? 'غیرفعال کردن محصول' : 'فعال‌سازی محصول'}
                          >
                            <Icon name={pkg.active !== false ? 'check' : 'cross'} size={13} />
                          </button>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditProduct(pkg)}
                            className="p-1.5 rounded-lg bg-[var(--surface-3)] hover:bg-amber-500/20 text-[var(--label-2)] hover:text-amber-500 border border-[var(--sep)] text-xs cursor-pointer transition-colors"
                            title="ویرایش محصول"
                          >
                            <Icon name="pencil" size={13} />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(pkg.id, pkg.name)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs cursor-pointer transition-colors"
                            title="حذف محصول"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SUBSCRIPTION HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-3.5">
            {/* Filter and Search Bar */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-black text-[var(--label)]">
                  تاریخچه اشتراک‌ها و تراکنش‌های پکیج‌ها
                </div>
                <button
                  type="button"
                  onClick={loadSubscriptions}
                  className="text-[11px] font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1 cursor-pointer"
                >
                  <Icon name="arrowClockwise" size={12} />
                  <span>بروزرسانی</span>
                </button>
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'همه اشتراک‌ها' },
                  { id: 'active', label: 'فعال' },
                  { id: 'pending', label: 'در انتظار تایید' },
                  { id: 'expired', label: 'منقضی شده' },
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHistoryFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      historyFilter === f.id
                        ? 'bg-amber-500 text-stone-950 shadow-xs'
                        : 'bg-[var(--surface-card)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Search Box */}
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
                <Icon name="magnifier" size={13} className="text-[var(--label-3)]" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={e => setHistorySearch(e.target.value)}
                  placeholder="جستجوی شاگرد یا پکیج..."
                  className="w-full bg-transparent border-none text-xs text-[var(--label)] focus:outline-none"
                />
              </div>
            </div>

            {/* Subscriptions List */}
            {loadingHistory ? (
              <div className="text-center py-10 text-xs text-[var(--label-3)]">
                درحال دریافت تاریخچه اشتراک‌ها...
              </div>
            ) : filteredSubscriptions.length === 0 ? (
              <div className="text-center py-10 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
                هیچ اشتراکی با فیلتر انتخابی یافت نشد.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSubscriptions.map((sub, idx) => {
                  const isActive = sub.status === 'active' || sub.status === 'approved'
                  const isPending = sub.status === 'pending'

                  return (
                    <div
                      key={sub.id || idx}
                      className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-[var(--label)]">
                              {sub.traineeName || 'ورزشکار بیوپاد'}
                            </span>
                            <span
                              className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${
                                isActive
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                  : isPending
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                  : 'bg-stone-500/15 text-[var(--label-3)]'
                              }`}
                            >
                              {isActive ? '✓ اشتراک فعال' : isPending ? '⏳ در انتظار تایید' : 'منقضی شده'}
                            </span>
                          </div>

                          <div className="text-[11px] text-[var(--label-2)] mt-0.5">
                            پکیج: <strong className="text-[var(--label)]">{sub.packageName}</strong>
                          </div>
                        </div>

                        {/* Final Paid Price */}
                        <div className="text-start font-mono">
                          <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                            {formatToman(sub.finalPrice || sub.originalPrice)} تومان
                          </div>
                          {sub.discount > 0 && (
                            <div className="text-[10px] text-[var(--label-3)] line-through">
                              {formatToman(sub.originalPrice)}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Details Strip */}
                      <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)] pt-2 border-t border-[var(--sep)] flex-wrap gap-2">
                        <div>
                          <span>شماره تماس: </span>
                          <span dir="ltr" className="font-mono text-[var(--label)]">
                            {sub.traineePhone || '—'}
                          </span>
                        </div>
                        <div>
                          <span>تاریخ دوره: </span>
                          <span className="text-[var(--label)]">
                            {toPersianDigits(sub.startDate)} تا {toPersianDigits(sub.endDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COACH PROFILE INFO */}
        {activeTab === 'profile' && (
          <div className="space-y-3.5">
            {/* Photo URL & Thumbnail */}
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                آدرس تصویر پرتره ورزشی (URL):
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  dir="ltr"
                  value={photoUrl}
                  onChange={e => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
                />
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[var(--surface-3)] shrink-0 border border-[var(--sep)] flex items-center justify-center">
                  {photoUrl ? (
                    <img src={photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Icon name="personCircle" size={24} />
                  )}
                </div>
              </div>
            </div>

            {/* Gallery */}
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                گالری تصاویر (هر خط: آدرس عکس | عنوان اختیاری):
              </label>
              <textarea
                rows={4}
                dir="ltr"
                value={galleryText}
                onChange={e => setGalleryText(e.target.value)}
                placeholder={'https://images.unsplash.com/photo-... | تمرین اسکوات\nhttps://images.unsplash.com/photo-... | سالن تمرین'}
                className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-[11px] text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed font-mono text-left"
              />
              {galleryPreview.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {galleryPreview.map((item, index) => (
                    <div
                      key={`${item.url}-${index}`}
                      title={item.caption || item.url}
                      className="w-12 h-12 rounded-lg overflow-hidden border border-[var(--sep)] bg-[var(--surface-3)] shrink-0"
                    >
                      <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
              <div className="text-[10.5px] text-[var(--label-3)] mt-1.5 leading-relaxed">
                تا ۸ عکس؛ در پروفایل حداکثر ۶ کاشی بنتو نمایش داده می‌شود. خالی‌گذاشتن، گالری را از پروفایل مخفی می‌کند.
              </div>
            </div>

            {/* Certificates */}
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                مدارک و افتخارات (هر خط: عنوان | صادرکننده | سال):
              </label>
              <textarea
                rows={3}
                value={certificatesText}
                onChange={e => setCertificatesText(e.target.value)}
                placeholder={'مدرک بین‌المللی CrossFit L2 | CrossFit HQ | ۲۰۲۳\nمقام اول مسابقات کشوری | فدراسیون بدنسازی | ۱۴۰۲'}
                className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
              />
              {certificatesPreview.length > 0 && (
                <div className="text-[10.5px] text-[var(--label-3)] mt-1.5">
                  {toPersianDigits(certificatesPreview.length)} مدرک شناسایی شد.
                </div>
              )}
            </div>

            {/* Specialty */}
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                تخصص و سبک مربیگری:
              </label>
              <input
                type="text"
                value={specialty}
                onChange={e => setSpecialty(e.target.value)}
                placeholder="کراس‌فیت، هایپرتروفی، اصلاح حرکتی..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                بیوگرافی، مدارک و افتخارات:
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="سوابق مربیگری، مدارک فدراسیون بدنسازی..."
                className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
              />
            </div>

            {/* Social Media & Messaging Channels */}
            <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
              <div className="flex items-center gap-2">
                <Icon name="chat" size={15} className="text-amber-500" />
                <span className="text-xs font-black text-[var(--label)]">
                  راه‌های ارتباطی و شبکه‌های اجتماعی مربی
                </span>
              </div>
              <div className="text-[10.5px] text-[var(--label-3)] leading-relaxed">
                این اطلاعات در کارت پروفایل شما برای ارتباط شاگردان و پیگیری تمرینات نمایش داده می‌شود.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {/* Instagram */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
                    <Icon name="instagram" size={13} className="text-pink-500" />
                    <span>آیدی اینستاگرام:</span>
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={instagram}
                    onChange={e => setInstagram(e.target.value)}
                    placeholder="coach_name (بدون @)"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* Telegram */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
                    <Icon name="telegram" size={13} className="text-sky-500" />
                    <span>آیدی تلگرام:</span>
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={telegram}
                    onChange={e => setTelegram(e.target.value)}
                    placeholder="coach_channel (بدون @)"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
                    <Icon name="whatsapp" size={13} className="text-emerald-500" />
                    <span>شماره یا لینک واتس‌اپ:</span>
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={whatsapp}
                    onChange={e => setWhatsapp(e.target.value)}
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* Bale Messenger */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1 flex items-center gap-1.5">
                    <Icon name="bale" size={13} className="text-teal-500" />
                    <span>آیدی پیام‌رسان بله:</span>
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={bale}
                    onChange={e => setBale(e.target.value)}
                    placeholder="coach_bale"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Dedicated Sheet Visibility Switch */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)] flex items-center justify-between gap-3 border border-[var(--sep)]">
              <div>
                <div className="text-xs font-black text-[var(--label)]">
                  پذیرش شاگرد جدید (نمایش در اپ)
                </div>
                <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                  فعال بودن کارت شما در بخش مربیان اختصاصی تنظیمات
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInDedicatedSheet(!showInDedicatedSheet)}
                className={`w-12 h-6 rounded-full transition-colors p-1 cursor-pointer flex items-center ${
                  showInDedicatedSheet ? 'bg-emerald-500 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
              </button>
            </div>
          </div>
        )}

        {/* Modal Footer Buttons */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all disabled:opacity-50"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  )
}
