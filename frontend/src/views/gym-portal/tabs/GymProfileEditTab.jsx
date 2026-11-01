import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { submitGymDraft } from '@domains/gym-portal/lib/gym-portal-api.js'
import { useUI } from '@store/ui/useUI.js'
import GymDetailsFields, { detailFromGym, detailPayload } from '@views/admin/tabs/GymDetailsFields.jsx'

export default function GymProfileEditTab({ gym, onProfileUpdated }) {
  const toast = useUI(s => s.toast)

  const [saving, setSaving] = useState(false)
  const [showDiff, setShowDiff] = useState(false)

  // Current draft or base profile
  const draft = gym.pendingDraft?.changes || {}
  const hasPending = gym.approvalStatus === 'pending_review' && Boolean(gym.pendingDraft)
  const isRejected = gym.approvalStatus === 'rejected'

  // Combine draft and live gym values for initial form
  const [name, setName] = useState(draft.name ?? gym.name ?? '')
  const [managerName, setManagerName] = useState(draft.managerName ?? gym.managerName ?? '')
  const [phone, setPhone] = useState(draft.phone ?? gym.phone ?? '')
  const [mobile, setMobile] = useState(draft.mobile ?? gym.mobile ?? '')
  const [city, setCity] = useState(draft.city ?? gym.city ?? 'تهران')
  const [district, setDistrict] = useState(draft.district ?? gym.district ?? '')
  const [address, setAddress] = useState(draft.address ?? gym.address ?? '')
  const [description, setDescription] = useState(draft.description ?? gym.description ?? '')
  const [coverImage, setCoverImage] = useState(draft.coverImage ?? gym.coverImage ?? '')
  const [logoUrl, setLogoUrl] = useState(draft.logoUrl ?? gym.logoUrl ?? '')
  const [instagram, setInstagram] = useState(draft.instagram ?? gym.instagram ?? '')
  const [website, setWebsite] = useState(draft.website ?? gym.website ?? '')
  const [mapUrl, setMapUrl] = useState(draft.mapUrl ?? gym.mapUrl ?? '')
  const [licensed, setLicensed] = useState(draft.licensed ?? gym.licensed ?? true)
  const [notes, setNotes] = useState(gym.pendingDraft?.notes ?? '')

  const [featuresText, setFeaturesText] = useState(() => {
    const feats = draft.features ?? gym.features
    return Array.isArray(feats) ? feats.join('، ') : 'گیت هوشمند بیوپاد، کمد هوشمند، بوفه سلامت'
  })

  const [galleryText, setGalleryText] = useState(() => {
    const gal = draft.gallery ?? gym.gallery
    return Array.isArray(gal)
      ? gal.map(item => (typeof item === 'string' ? item : [item?.url, item?.caption].filter(Boolean).join(' | '))).join('\n')
      : ''
  })

  const galleryParsed = useMemo(() => {
    return galleryText
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [url, caption] = line.split('|').map(s => s.trim())
        return { url, caption: caption || '' }
      })
      .filter(g => Boolean(g.url))
  }, [galleryText])

  // Deep details (sessions with gender & days of the week, fees, attendance, coaches list, closed days)
  const [details, setDetails] = useState(() => detailFromGym({ ...gym, ...draft }))

  // Sync state if gym prop updates
  useEffect(() => {
    const d = gym.pendingDraft?.changes || {}
    setName(d.name ?? gym.name ?? '')
    setManagerName(d.managerName ?? gym.managerName ?? '')
    setPhone(d.phone ?? gym.phone ?? '')
    setMobile(d.mobile ?? gym.mobile ?? '')
    setCity(d.city ?? gym.city ?? 'تهران')
    setDistrict(d.district ?? gym.district ?? '')
    setAddress(d.address ?? gym.address ?? '')
    setDescription(d.description ?? gym.description ?? '')
    setCoverImage(d.coverImage ?? gym.coverImage ?? '')
    setLogoUrl(d.logoUrl ?? gym.logoUrl ?? '')
    setInstagram(d.instagram ?? gym.instagram ?? '')
    setWebsite(d.website ?? gym.website ?? '')
    setMapUrl(d.mapUrl ?? gym.mapUrl ?? '')
    setLicensed(d.licensed ?? gym.licensed ?? true)
    setNotes(gym.pendingDraft?.notes ?? '')

    const feats = d.features ?? gym.features
    setFeaturesText(Array.isArray(feats) ? feats.join('، ') : 'گیت هوشمند بیوپاد، کمد هوشمند، بوفه سلامت')

    const gal = d.gallery ?? gym.gallery
    setGalleryText(Array.isArray(gal) ? gal.map(item => (typeof item === 'string' ? item : [item?.url, item?.caption].filter(Boolean).join(' | '))).join('\n') : '')

    setDetails(detailFromGym({ ...gym, ...d }))
  }, [gym])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast('نام مجموعه ورزشی الزامی است.')
      return
    }

    try {
      setSaving(true)

      const features = featuresText
        .split(/[،,]/)
        .map(f => f.trim())
        .filter(Boolean)

      const gallery = galleryText
        .split('\n')
        .map(line => {
          const parts = line.split('|').map(s => s.trim())
          const url = parts[0]
          const caption = parts[1] || ''
          return url ? (caption ? { url, caption } : url) : null
        })
        .filter(Boolean)

      const payload = {
        name: name.trim(),
        managerName: managerName.trim(),
        city: city.trim() || 'تهران',
        district: district.trim(),
        address: address.trim(),
        phone: phone.trim(),
        mobile: mobile.trim(),
        description: description.trim(),
        coverImage: coverImage.trim(),
        logoUrl: logoUrl.trim(),
        instagram: instagram.trim(),
        website: website.trim(),
        mapUrl: mapUrl.trim(),
        licensed: Boolean(licensed),
        features,
        gallery,
        notes: notes.trim(),
        ...detailPayload(details),
      }

      const res = await submitGymDraft(payload, gym.id)
      if (res?.ok) {
        toast(res.message || 'پیش‌نویس با موفقیت ثبت شد و در صف تایید ادمین بیوپاد قرار گرفت.')
        if (onProfileUpdated) onProfileUpdated(res.gym)
      } else {
        toast(res?.error || 'خطا در ثبت تغییرات')
      }
    } catch (err) {
      toast(err.message || 'خطا در برقراری ارتباط با سرور')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 font-sans text-start pb-12">
      {/* Pending Approval Diff Ribbon */}
      {hasPending && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <Icon name="clock" size={16} />
              <span className="text-xs font-black">
                پیش‌نویس تغییرات شما در صف بازبینی ادمین بیوپاد قرار دارد
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowDiff(p => !p)}
              className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
            >
              {showDiff ? 'بستن پیش‌نمایش تفاوت‌ها ▲' : 'مشاهده فیلدهای تغییریافته ▼'}
            </button>
          </div>

          {showDiff && (
            <div className="mt-3 pt-3 border-t border-amber-500/20 text-xs flex flex-col gap-2">
              <div className="text-[11px] text-[var(--label-2)]">
                آخرین تغییرات ارسالی شما (پس از تایید ادمین، جایگزین اطلاعات عمومی باشگاه خواهد شد):
              </div>
              <div className="bg-[var(--surface)] p-3 rounded-xl border border-amber-500/20 flex flex-col gap-1.5 font-mono text-[11px] max-h-60 overflow-y-auto">
                {Object.entries(draft).map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between border-b border-[var(--sep)]/50 pb-1">
                    <span className="text-[var(--label-3)] font-sans font-bold">{k}:</span>
                    <span className="text-[var(--label)] font-black text-end max-w-xs break-words">
                      {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {isRejected && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Icon name="alertTriangle" size={18} />
          </div>
          <div>
            <div className="text-xs font-black text-rose-700 dark:text-rose-300">
              آخرین پیش‌نویس ارسالی شما تایید نشد
            </div>
            <p className="text-xs text-[var(--label-2)] mt-0.5">
              پیام تیم تایید ادمین: {gym.rejectionReason || 'لطفاً فیلدها را بازنگری و مجدداً ارسال نمایید.'}
            </p>
          </div>
        </div>
      )}

      {/* Main Complete Form */}
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        {/* Top Header Card */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-black text-[var(--label)]">
              ویرایش کامل پروفایل و کاتالوگ مجموعه ورزشی
            </h2>
            <p className="text-xs text-[var(--label-3)] mt-0.5">
              اطلاعات، سانس‌ها، تصاویر و خدمات زیر در کارت عمومی باشگاه و اپلیکیشن ورزشکاران نمایش داده می‌شوند.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 disabled:opacity-50 ms-auto"
          >
            <Icon name="check" size={15} />
            <span>{saving ? 'در حال ارسال...' : 'ثبت و ارسال جهت تایید ادمین'}</span>
          </button>
        </div>

        {/* Section 1: Basic Information */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
            <Icon name="building" size={16} className="text-teal-600 dark:text-teal-400" />
            <h3 className="text-xs font-black text-[var(--label)]">مشخصات اصلی و هویت مجموعه</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">نام رسمی باشگاه</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="مثال: مجموعه ورزشی اکسیر"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">نام مدیر / مسئول باشگاه</label>
              <input
                type="text"
                value={managerName}
                onChange={e => setManagerName(e.target.value)}
                placeholder="مثال: مهندس حسینی"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">تلفن ثابت مجموعه</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="۰۲۱-۸۸۹۹۰۰۱۱"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">تلفن همراه مدیریت</label>
              <input
                type="text"
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">شهر و منطقه</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="شهر (تهران)"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
                />
                <input
                  type="text"
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  placeholder="منطقه / محله (سعادت‌آباد)"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">مجوز رسمی فدراسیون</label>
              <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] cursor-pointer text-xs text-[var(--label)] h-[38px]">
                <input
                  type="checkbox"
                  checked={licensed}
                  onChange={e => setLicensed(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-0"
                />
                <span>دارای پروانه و مجوز معتبر از وزارت ورزش</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">آدرس دقیق مجموعه</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="خیابان اصلی، فرعی، پلاک، طبقه..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">معرفی و توضیحات باشگاه</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="شرح امکانات، دستگاه‌ها، فضا، محیط تمرین و مزایای سالن..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* Section 2: Media & Gallery */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
            <Icon name="camera" size={16} className="text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs font-black text-[var(--label)]">تصاویر، لوگو و گالری سالن</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک تصویر کاور اصلی</label>
              <input
                type="url"
                value={coverImage}
                onChange={e => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left"
              />
              {coverImage && (
                <div className="mt-2 h-24 rounded-xl overflow-hidden border border-[var(--sep)]">
                  <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک تصویر لوگو (مربعی)</label>
              <input
                type="url"
                value={logoUrl}
                onChange={e => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left"
              />
              {logoUrl && (
                <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-[var(--sep)] p-1 bg-white">
                  <img src={logoUrl} alt="Logo Preview" className="w-full h-full object-contain" />
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              گالری تصاویر مجموعه (هر خط یک لینک تصویر به همراه توضیح اختیاری با |)
            </label>
            <textarea
              rows={3}
              value={galleryText}
              onChange={e => setGalleryText(e.target.value)}
              placeholder={'https://.../gym1.jpg | سالن دستگاه‌های وزنه آزاد\nhttps://.../gym2.jpg | رختکن و کمدهای هوشمند بیوپاد'}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left resize-none"
            />
            {galleryParsed.length > 0 && (
              <div className="space-y-2 mt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {galleryParsed.map((item, index) => {
                    const isBento = index < 6
                    return (
                      <div
                        key={`${item.url}-${index}`}
                        title={item.caption || item.url}
                        className={`relative w-12 h-12 rounded-lg overflow-hidden border shrink-0 group ${
                          isBento ? 'border-teal-500/80 shadow-xs' : 'border-dashed border-[var(--sep)] opacity-75'
                        }`}
                      >
                        <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                        <span
                          className={`absolute top-0.5 start-0.5 px-1 py-0.2 rounded text-[7.5px] font-black ${
                            isBento ? 'bg-teal-600 text-white' : 'bg-black/70 text-white'
                          }`}
                        >
                          {isBento ? 'بنتو' : 'صف'}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="text-[10px] text-[var(--label-3)] leading-relaxed">
                  {galleryParsed.length <= 6
                    ? `${toPersianDigits(galleryParsed.length)} تصویر در شبکه بنتو با چیدمان هوشمند قرار می‌گیرند (بدون فضای خالی یا ناقص).`
                    : `۶ تصویر اول در شبکه اصلی بنتو قرار می‌گیرند و ${toPersianDigits(galleryParsed.length - 6)} تصویر بعدی به عنوان صف سایر تصاویر آلبوم (Queue Strip) با اسکرول افقی نمایش داده می‌شوند.`}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Social & Online Channels */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
            <Icon name="link" size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-xs font-black text-[var(--label)]">کانال‌های ارتباطی و موقعیت مکانی</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">پیج اینستاگرام</label>
              <input
                type="text"
                value={instagram}
                onChange={e => setInstagram(e.target.value)}
                placeholder="@gym_handle"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">وب‌سایت اختصاصی</label>
              <input
                type="text"
                value={website}
                onChange={e => setWebsite(e.target.value)}
                placeholder="www.mygym.ir"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک نقشه (بلد / نشان / گوگل)</label>
              <input
                type="url"
                value={mapUrl}
                onChange={e => setMapUrl(e.target.value)}
                placeholder="https://neshan.org/..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-left"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              امکانات و ویژگی‌های باشگاه (با ویرگول جدا کنید)
            </label>
            <input
              type="text"
              value={featuresText}
              onChange={e => setFeaturesText(e.target.value)}
              placeholder="گیت هوشمند بیوپاد، کمد هوشمند، بوفه سلامت، سونا خشک، سونا بخار، جکوزی، پارکینگ، اینترنت رایگان"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* Section 4: Deep Details, Sessions, Days, Coaches & Numbers */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b border-[var(--sep)] pb-2.5">
            <Icon name="clock" size={16} className="text-amber-600 dark:text-amber-400" />
            <h3 className="text-xs font-black text-[var(--label)]">ساعات سانس‌ها، روزهای کاری، ظرفیت و شهریه</h3>
          </div>

          {/* Connected to GymDetailsFields directly */}
          <GymDetailsFields values={details} onChange={setDetails} />
        </div>

        {/* Section 5: Admin Submission Note */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col gap-2">
          <label className="text-xs font-bold text-[var(--label)]">
            توضیحات یا یادداشت برای تیم بازبینی ادمین بیوپاد:
          </label>
          <input
            type="text"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="مثال: به‌روزرسانی سانس بانوان و شهریه ماهانه جدید طبق مصوبه فدراسیون..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
          />
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--sep)]">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-8 py-3 rounded-xl text-xs sm:text-sm font-black bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center gap-2 shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name="check" size={16} />
            <span>{saving ? 'در حال ارسال به ادمین...' : 'ثبت و ارسال جهت تایید ادمین بیوپاد'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
