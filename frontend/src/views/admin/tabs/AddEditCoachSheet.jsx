import React, { useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import {
  certificatesToText,
  galleryToText,
  normalizeCertificates,
  normalizeGallery,
  parseCertificatesText,
  parseGalleryText,
} from '@domains/coaching/lib/coach-media.js'

function persianToday() {
  const d = getPersianDate(new Date())
  return toPersianDigits(`${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`)
}

export function AddEditCoachSheet({ coach = null, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const isEditing = Boolean(coach?.id)

  const [name, setName] = useState(coach?.name || '')
  const [specialty, setSpecialty] = useState(coach?.specialty || '')
  const [photoUrl, setPhotoUrl] = useState(coach?.photoUrl || coach?.avatarUrl || '')
  const [bio, setBio] = useState(coach?.bio || '')
  const [sessionPrice, setSessionPrice] = useState(coach?.sessionPrice ? String(coach.sessionPrice) : '350000')
  const [monthlyPackagePrice, setMonthlyPackagePrice] = useState(coach?.monthlyPackagePrice ? String(coach.monthlyPackagePrice) : '1200000')
  const [vipPackagePrice, setVipPackagePrice] = useState(coach?.vipPackagePrice ? String(coach.vipPackagePrice) : '2400000')
  const [phone, setPhone] = useState(coach?.phone || '')
  const [email, setEmail] = useState(coach?.email || '')
  const [commissionPct, setCommissionPct] = useState(coach?.commissionPct ? String(coach.commissionPct) : '15')
  const [maxCapacity, setMaxCapacity] = useState(coach?.maxCapacity ? String(coach.maxCapacity) : '20')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach?.showInDedicatedSheet !== false)
  const [category, setCategory] = useState(coach?.category || 'crossfit')
  const [instagram, setInstagram] = useState(coach?.instagram || '')
  const [telegram, setTelegram] = useState(coach?.telegram || '')
  const [whatsapp, setWhatsapp] = useState(coach?.whatsapp || '')
  const [bale, setBale] = useState(coach?.bale || '')
  const [experienceYears, setExperienceYears] = useState(coach?.experienceYears ? String(coach.experienceYears) : '5')
  const [classesCount, setClassesCount] = useState(coach?.classesCount ? String(coach.classesCount) : '1')
  const [joinDate, setJoinDate] = useState(coach?.joinDate || persianToday())
  const [services, setServices] = useState(Array.isArray(coach?.services) ? coach.services.join('\n') : '')
  const [galleryText, setGalleryText] = useState(() => galleryToText(coach?.gallery))
  const [certificatesText, setCertificatesText] = useState(() => certificatesToText(coach?.certificates))
  const galleryPreview = useMemo(() => parseGalleryText(galleryText), [galleryText])
  const certificatesPreview = useMemo(() => parseCertificatesText(certificatesText), [certificatesText])
  const [pkgRows, setPkgRows] = useState(() => {
    const list = Array.isArray(coach?.packages) && coach.packages.length
      ? coach.packages
      : [
        { id: 'single_session', title: 'جلسه تمرینی خصوصی (حضوری/آنلاین)', period: 'هر جلسه', desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی', price: coach?.sessionPrice || 350000 },
        { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', period: 'ماهانه', desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم', price: coach?.monthlyPackagePrice || 1200000 },
        { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم', price: coach?.vipPackagePrice || 2400000 },
      ]
    return list.map(p => ({
      id: p.id || `pkg_${Math.random().toString(36).slice(2, 8)}`,
      title: p.title || '',
      period: p.period || 'ماهانه',
      desc: p.desc || '',
      price: p.price || 0,
    }))
  })
  const updatePkg = (index, key, value) => {
    setPkgRows(rows => rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)))
  }
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast('نام مربی الزامی است.')
    try {
      setSubmitting(true)
      await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify({
          id: coach?.id,
          name: name.trim(),
          specialty: specialty.trim() || 'بدنسازی و فیتنس',
          photoUrl: photoUrl.trim(),
          bio: bio.trim(),
          sessionPrice: Number(sessionPrice) || 350000,
          monthlyPackagePrice: Number(monthlyPackagePrice) || 1200000,
          vipPackagePrice: Number(vipPackagePrice) || 2400000,
          phone: phone.trim(),
          email: email.trim(),
          commissionPct: Number(commissionPct) || 15,
          maxCapacity: Number(maxCapacity) || 20,
          showInDedicatedSheet,
          category,
          instagram: instagram.trim(),
          telegram: telegram.trim(),
          whatsapp: whatsapp.trim(),
          bale: bale.trim(),
          experienceYears: Number(experienceYears) || 5,
          classesCount: Number(classesCount) || 1,
          joinDate: joinDate.trim(),
          services: services.split('\n').map(item => item.trim()).filter(Boolean),
          gallery: normalizeGallery(galleryPreview),
          certificates: normalizeCertificates(certificatesPreview),
          packages: pkgRows
            .filter(pkg => pkg.title.trim())
            .map(pkg => ({
              id: pkg.id,
              title: pkg.title.trim(),
              period: pkg.period || 'ماهانه',
              desc: pkg.desc.trim(),
              price: ({
                single_session: Number(sessionPrice) || 350000,
                monthly_plan: Number(monthlyPackagePrice) || 1200000,
                vip_coaching: Number(vipPackagePrice) || 2400000,
              }[pkg.id]) || pkg.price || 0,
            })),
        }),
      })
      toast(isEditing ? 'اطلاعات مربی بروزرسانی شد.' : 'مربی جدید با موفقیت ثبت شد.')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت مربی')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '8px 4px', direction: 'rtl', maxHeight: '85vh', overflowY: 'auto' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800 }}>
        {isEditing ? `ویرایش مربی: ${coach.name}` : 'ثبت مربی جدید در سیستم بیوپاد'}
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Photo URL & Live Preview */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            آدرس عکس پرتره مربی (Photo / Avatar URL)
          </label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              type="url"
              className="input"
              value={photoUrl}
              onChange={e => setPhotoUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                direction: 'ltr',
              }}
            />
            {photoUrl && (
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--sep)',
                  flexShrink: 0,
                }}
              >
                <img
                  src={photoUrl}
                  alt="preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { e.target.style.display = 'none' }}
                />
              </div>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            عکس باکیفیت و ترجیحاً عمودی ورزشی برای نمایش بزرگ و جذاب روی کارت مربی.
          </div>
        </div>

        {/* Name */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            نام و نام خانوادگی مربی
          </label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: استاد علی امینی"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            required
          />
        </div>

        {/* Specialty & Category */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              تخصص و حوزه‌های تمرینی
            </label>
            <input
              type="text"
              className="input"
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              placeholder="مثال: هایپرتروفی، فانکشنال، کراس‌فیت"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              دسته‌بندی
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="crossfit">کراس‌فیت و هایپرتروفی</option>
              <option value="corrective">اصلاحی و پیلاتس</option>
              <option value="bodybuilding">فیزیک و بادی‌بیلدینگ</option>
            </select>
          </div>
        </div>

        {/* Bio */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            بیوگرافی و افتخارات رسمی فدراسیون
          </label>
          <textarea
            rows={2}
            className="input"
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="سوابق قهرمانی، مدارک فدراسیون بین‌المللی و تجربیات هدایت ورزشکاران..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
          />
        </div>

        {/* Pricing Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              نرخ هر جلسه خصوصی (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={sessionPrice}
              onChange={e => setSessionPrice(e.target.value)}
              placeholder="350000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              پکیج ماهانه تمرین+تغذیه (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={monthlyPackagePrice}
              onChange={e => setMonthlyPackagePrice(e.target.value)}
              placeholder="1200000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              پکیج VIP تمام‌عیار (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={vipPackagePrice}
              onChange={e => setVipPackagePrice(e.target.value)}
              placeholder="2400000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        {/* Package titles & descriptions — shown on the public coach profile */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            عنوان و توضیح پکیج‌های مربیگری (در پروفایل عمومی نمایش داده می‌شود)
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {pkgRows.map((pkg, index) => (
              <div
                key={pkg.id}
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  padding: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <input
                  type="text"
                  className="input"
                  value={pkg.title}
                  onChange={e => updatePkg(index, 'title', e.target.value)}
                  placeholder="عنوان پکیج"
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', fontSize: 12.5, fontWeight: 700 }}
                />
                <textarea
                  rows={2}
                  className="input"
                  value={pkg.desc}
                  onChange={e => updatePkg(index, 'desc', e.target.value)}
                  placeholder="توضیح کوتاه این پکیج"
                  style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label)', resize: 'vertical', fontSize: 12 }}
                />
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            قیمت هر پکیج از فیلدهای نرخ بالای همین فرم خوانده می‌شود.
          </div>
        </div>

        {/* Contact Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>شماره تماس</label>
            <input
              type="text"
              className="input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="۰۹۱۲..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>ایمیل</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="coach@example.com"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>
        </div>

        {/* Social profiles — shown on the public coach profile */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            شبکه‌های اجتماعی مربی (در پروفایل عمومی نمایش داده می‌شود)
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              type="text"
              className="input"
              value={instagram}
              onChange={e => setInstagram(e.target.value)}
              placeholder="اینستاگرام: coach.name"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
            <input
              type="text"
              className="input"
              value={telegram}
              onChange={e => setTelegram(e.target.value)}
              placeholder="تلگرام: coach_name"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
            <input
              type="text"
              className="input"
              value={whatsapp}
              onChange={e => setWhatsapp(e.target.value)}
              placeholder="واتس‌اپ: 09123456789"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
            <input
              type="text"
              className="input"
              value={bale}
              onChange={e => setBale(e.target.value)}
              placeholder="بله: coach_name"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            دسته (بدون @) یا لینک کامل. هر فیلد خالی باشد، دکمه‌اش در پروفایل مربی نمایش داده نمی‌شود.
          </div>
        </div>

        {/* Experience, classes & membership date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              سابقه مربیگری (سال)
            </label>
            <input
              type="number"
              className="input"
              value={experienceYears}
              onChange={e => setExperienceYears(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              تعداد کلاس‌های فعال
            </label>
            <input
              type="number"
              className="input"
              value={classesCount}
              onChange={e => setClassesCount(e.target.value)}
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              تاریخ عضویت در بیوپاد
            </label>
            <input
              type="text"
              className="input"
              value={joinDate}
              onChange={e => setJoinDate(e.target.value)}
              placeholder="۱۴۰۴/۰۶/۱۰"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        {/* Services — one per line, shown on the public profile */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            خدمات مربی (هر خط یک خدمت)
          </label>
          <textarea
            rows={4}
            className="input"
            value={services}
            onChange={e => setServices(e.target.value)}
            placeholder={'برنامه تمرینی اختصاصی\nرژیم غذایی هدفمند\nآنالیز فرم حرکات\nپشتیبانی هفتگی'}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
          />
        </div>

        {/* Gallery — bento grid on the public profile */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            گالری تصاویر مربی (هر خط: آدرس عکس | عنوان اختیاری)
          </label>
          <textarea
            rows={4}
            className="input"
            value={galleryText}
            onChange={e => setGalleryText(e.target.value)}
            placeholder={'https://images.unsplash.com/photo-... | تمرین اسکوات\nhttps://images.unsplash.com/photo-... | سالن تمرین'}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical', direction: 'ltr', textAlign: 'left' }}
          />
          {galleryPreview.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {galleryPreview.map((item, index) => (
                <div
                  key={`${item.url}-${index}`}
                  title={item.caption || item.url}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 10,
                    overflow: 'hidden',
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-3)',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={item.url}
                    alt={item.caption || ''}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none' }}
                  />
                </div>
              ))}
            </div>
          )}
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            تا ۸ عکس؛ در پروفایل حداکثر ۶ کاشی بنتو نمایش داده می‌شود. اگر خالی باشد، گالری در پروفایل مخفی می‌شود.
          </div>
        </div>

        {/* Certificates — shown on the public profile */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            مدارک و افتخارات (هر خط: عنوان | صادرکننده | سال)
          </label>
          <textarea
            rows={3}
            className="input"
            value={certificatesText}
            onChange={e => setCertificatesText(e.target.value)}
            placeholder={'مدرک بین‌المللی CrossFit L2 | CrossFit HQ | ۲۰۲۳\nمقام اول مسابقات کشوری | فدراسیون بدنسازی | ۱۴۰۲'}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
          />
          {certificatesPreview.length > 0 && (
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
              {certificatesPreview.length} مدرک معتبر شناسایی شد.
            </div>
          )}
        </div>

        {/* Capacity & Platform Commission */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>حداکثر ظرفیت شاگردان</label>
            <input
              type="number"
              className="input"
              value={maxCapacity}
              onChange={e => setMaxCapacity(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>درصد کارمزد پلتفرم</label>
            <select
              value={commissionPct}
              onChange={e => setCommissionPct(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="10">۱۰ درصد</option>
              <option value="15">۱۵ درصد</option>
              <option value="20">۲۰ درصد</option>
              <option value="25">۲۵ درصد</option>
            </select>
          </div>
        </div>

        {/* Show in Dedicated Sheet Switch */}
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 12,
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              نمایش در صفحه «مربیان اختصاصی بیوپاد»
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
              اگر فعال باشد، کارت مربی در شیت تنظیمات و صفحه انتخاب مربی برای تمام کاربران به نمایش درمی‌آید.
            </div>
          </div>
          <input
            type="checkbox"
            checked={showInDedicatedSheet}
            onChange={e => setShowInDedicatedSheet(e.target.checked)}
            style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--acc)' }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button
            type="submit"
            className="btn primary"
            disabled={submitting}
            style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 800, cursor: 'pointer' }}
          >
            {submitting ? 'درحال ثبت...' : (isEditing ? 'ذخیره تغییرات مربی' : 'ثبت مربی جدید')}
          </button>
          <button
            type="button"
            className="btn"
            onClick={close}
            style={{ padding: 12, borderRadius: 10, cursor: 'pointer' }}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
