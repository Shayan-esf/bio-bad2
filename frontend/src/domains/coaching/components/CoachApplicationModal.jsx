import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'

export default function CoachApplicationModal({
  isOpen,
  onClose,
  user,
  toast,
  onSubmitted,
}) {
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [specialty, setSpecialty] = useState('بدنسازی و هایپرتروفی')
  const [experienceYears, setExperienceYears] = useState('3')
  const [bio, setBio] = useState('')
  const [instagram, setInstagram] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast?.('لطفاً نام و نام‌خانوادگی خود را وارد کنید.')
    if (!phone.trim()) return toast?.('شماره تماس جهت هماهنگی و بررسی الزامی است.')

    try {
      setSubmitting(true)
      const res = await api('/api/coach/profile-request', {
        method: 'POST',
        body: JSON.stringify({
          userId: user?.id,
          name: name.trim(),
          isApplication: true,
          changes: {
            name: name.trim(),
            phone: phone.trim(),
            specialty: specialty.trim(),
            experienceYears: Number(experienceYears) || 1,
            bio: bio.trim(),
            instagram: instagram.trim(),
            isApplication: true,
          },
        }),
      })

      if (res?.ok) {
        toast?.('درخواست همکاری مربیگری با موفقیت ارسال شد و در صف تایید مدیریت قرار گرفت.')
        onSubmitted?.(res.request)
        onClose?.()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در ثبت درخواست مربیگری')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 text-start font-sans">
      <div className="w-full max-w-[500px] max-h-[92vh] overflow-y-auto no-scrollbar bg-[var(--surface-card)] rounded-3xl p-5 sm:p-6 border border-black/10 dark:border-white/10 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-black shadow-md text-lg">
              🥋
            </div>
            <div>
              <h2 className="text-base font-black text-[var(--label)] m-0">
                درخواست همکاری مربیگری
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                عضویت در کادر مربیان رسمی بیوپاد و هدایت شاگردان
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center border-0 cursor-pointer"
          >
            <Icon name="xmark" size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نام و نام‌خانوادگی کامل
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: علی احمدی"
              className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs font-bold outline-hidden focus:border-[var(--acc)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                شماره تماس (جهت مصاحبه)
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="۰۹۱۲..."
                className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs font-bold outline-hidden focus:border-[var(--acc)] text-start"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                سابقه مربیگری (سال)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={experienceYears}
                onChange={e => setExperienceYears(e.target.value)}
                className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs font-bold outline-hidden focus:border-[var(--acc)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              گرایش و تخصص اصلی
            </label>
            <select
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs font-bold outline-hidden focus:border-[var(--acc)] cursor-pointer"
            >
              <option value="بدنسازی و هایپرتروفی">بدنسازی و هایپرتروفی (افزایش حجم)</option>
              <option value="فیزیک کلاسیک و کات عضلانی">فیزیک کلاسیک و کات عضلانی</option>
              <option value="کراس‌فیت و آمادگی جسمانی">کراس‌فیت و آمادگی جسمانی</option>
              <option value="حرکات اصلاحی و پیلاتس">حرکات اصلاحی، ناهنجاری‌ها و پیلاتس</option>
              <option value="تغذیه ورزشی و چربی‌سوزی">تغذیه ورزشی و چربی‌سوزی هدفمند</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              خلاصه مدارک، دوره‌ها یا سوابق قهرمانی
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="مدارک فدراسیونی، دوره‌های بین‌المللی، سابقه قهرمانی و باشگاه‌هایی که فعالیت داشته‌اید..."
              className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs outline-hidden focus:border-[var(--acc)] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              آیدی اینستاگرام یا لینک رزومه (اختیاری)
            </label>
            <input
              type="text"
              dir="ltr"
              value={instagram}
              onChange={e => setInstagram(e.target.value)}
              placeholder="coach.account"
              className="w-full p-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)] text-xs outline-hidden focus:border-[var(--acc)] text-start"
            />
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-98 text-white font-black text-xs border-0 cursor-pointer shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <Icon name="check" size={14} />
              <span>{submitting ? 'درحال ارسال درخواست...' : 'ثبت نهایی درخواست مربیگری'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-3 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] text-xs font-bold border border-[var(--sep)] cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
