import { useState } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { api } from '../../../../lib/api/api.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { formatToman } from '../../../../lib/i18n/format.js'

export default function CoachProfileSettingsModal({
  coach,
  isOpen,
  onClose,
  onCoachUpdated,
  toast,
}) {
  if (!isOpen || !coach) return null

  const [photoUrl, setPhotoUrl] = useState(coach.photoUrl || '')
  const [bio, setBio] = useState(coach.bio || '')
  const [specialty, setSpecialty] = useState(coach.specialty || '')
  const [sessionPrice, setSessionPrice] = useState(coach.sessionPrice || 400000)
  const [monthlyPackagePrice, setMonthlyPackagePrice] = useState(coach.monthlyPackagePrice || 1400000)
  const [vipPackagePrice, setVipPackagePrice] = useState(coach.vipPackagePrice || 2800000)
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach.showInDedicatedSheet !== false)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api('/api/coach/profile', {
        method: 'POST',
        body: JSON.stringify({
          coachId: coach.id,
          photoUrl: photoUrl.trim(),
          bio: bio.trim(),
          specialty: specialty.trim(),
          sessionPrice: Number(sessionPrice) || 0,
          monthlyPackagePrice: Number(monthlyPackagePrice) || 0,
          vipPackagePrice: Number(vipPackagePrice) || 0,
          showInDedicatedSheet,
        }),
      })

      if (res?.ok) {
        toast?.('پروفایل و تعرفه‌های مربیگری با موفقیت ذخیره شد.')
        onCoachUpdated?.(res.coach)
        onClose()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در ذخیره پروفایل')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[500px] max-h-[90vh] overflow-y-auto no-scrollbar bg-[var(--surface-card)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-2xl space-y-4 text-start font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--sep)]">
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0 flex items-center gap-2">
              <Icon name="pencil" size={15} />
              <span>تنظیمات پروفایل و تعرفه‌های مربی</span>
            </h3>
            <div className="text-xs text-[var(--label-3)] mt-0.5">
              اطلاعات کارت شما در صفحه «مربیان اختصاصی» اپلیکیشن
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

        {/* Form Body */}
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

          {/* Pricing Inputs */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] space-y-2.5 border border-[var(--sep)]">
            <div className="text-xs font-black text-amber-600 dark:text-amber-400">
              تعرفه‌های پکیج و جلسات (تومان):
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                  هر جلسه خصوصی:
                </label>
                <input
                  type="number"
                  step="50000"
                  value={sessionPrice}
                  onChange={e => setSessionPrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                  پکیج ماهانه تمرین+تغذیه:
                </label>
                <input
                  type="number"
                  step="100000"
                  value={monthlyPackagePrice}
                  onChange={e => setMonthlyPackagePrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                  پکیج VIP اختصاصی:
                </label>
                <input
                  type="number"
                  step="100000"
                  value={vipPackagePrice}
                  onChange={e => setVipPackagePrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] text-xs text-[var(--label)] font-mono border border-black/10 dark:border-white/10"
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

        {/* Modal Footer Buttons */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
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
