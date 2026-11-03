import { useMemo, useState } from 'react'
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

export function useAddEditCoachSheet({ coach = null, close, onSaved }) {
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
          userId: coach?.userId,
          status: coach?.status || 'verified',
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

  return {
    isEditing,
    name,
    setName,
    specialty,
    setSpecialty,
    photoUrl,
    setPhotoUrl,
    bio,
    setBio,
    sessionPrice,
    setSessionPrice,
    monthlyPackagePrice,
    setMonthlyPackagePrice,
    vipPackagePrice,
    setVipPackagePrice,
    phone,
    setPhone,
    email,
    setEmail,
    commissionPct,
    setCommissionPct,
    maxCapacity,
    setMaxCapacity,
    showInDedicatedSheet,
    setShowInDedicatedSheet,
    category,
    setCategory,
    instagram,
    setInstagram,
    telegram,
    setTelegram,
    whatsapp,
    setWhatsapp,
    bale,
    setBale,
    experienceYears,
    setExperienceYears,
    classesCount,
    setClassesCount,
    joinDate,
    setJoinDate,
    services,
    setServices,
    galleryText,
    setGalleryText,
    certificatesText,
    setCertificatesText,
    galleryPreview,
    certificatesPreview,
    pkgRows,
    updatePkg,
    submitting,
    handleSubmit,
  }
}