import { useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import {
  certificatesToText,
  cleanPhoneNumber,
  cleanSocialHandle,
  galleryToText,
  normalizeCertificates,
  normalizeGallery,
  parseCertificatesText,
  parseGalleryText,
} from '@domains/coaching/lib/coach-media.js'
import { coachCompletion } from './coach-profile-completion.js'
import { toEnglishDigits } from './CoachEditorControls.jsx'

function persianToday() {
  const d = getPersianDate(new Date())
  return toPersianDigits(`${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`)
}

const HEADLINE_TO_PACKAGE = {
  sessionPrice: 'single_session',
  monthlyPackagePrice: 'monthly_plan',
  vipPackagePrice: 'vip_coaching',
}

function initialPackages(coach) {
  const list = Array.isArray(coach?.packages) && coach.packages.length
    ? coach.packages
    : [
      {
        id: 'single_session',
        title: 'جلسه تمرینی خصوصی (حضوری/آنلاین)',
        period: 'هر جلسه',
        desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی',
        price: coach?.sessionPrice || 350000,
      },
      {
        id: 'monthly_plan',
        title: 'پکیج ماهانه برنامه تمرینی و تغذیه',
        period: 'ماهانه',
        desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم',
        price: coach?.monthlyPackagePrice || 1200000,
      },
      {
        id: 'vip_coaching',
        title: 'کوچینگ VIP تمام‌عیار بیوپاد',
        period: 'ماهانه',
        desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم',
        price: coach?.vipPackagePrice || 2400000,
      },
    ]
  return list.map((p, index) => ({
    id: p.id || `pkg_${index + 1}`,
    title: p.title || p.name || '',
    period: p.period || 'ماهانه',
    desc: p.desc || p.description || '',
    category: p.category || (index === 0 ? 'private_session' : index === 1 ? 'combo' : 'vip'),
    price: Number(p.price) || 0,
    active: p.active !== false,
  }))
}

export function useCoachEditorForm({ coach = null, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const isEditing = Boolean(coach?.id)

  const [activeTab, setActiveTab] = useState('identity')

  const [name, setName] = useState(coach?.name || '')
  const [specialty, setSpecialty] = useState(coach?.specialty || '')
  const [category, setCategory] = useState(coach?.category || 'crossfit')
  const [location, setLocation] = useState(coach?.location || coach?.gym || '')
  const [photoUrl, setPhotoUrl] = useState(coach?.photoUrl || coach?.avatarUrl || '')
  const [bio, setBio] = useState(coach?.bio || '')
  const [aboutStructured, setAboutStructured] = useState(() => coach?.aboutStructured || null)

  const [services, setServices] = useState(() => (Array.isArray(coach?.services) ? coach.services.filter(Boolean) : []))
  const [galleryText, setGalleryText] = useState(() => galleryToText(coach?.gallery))
  const [certificatesText, setCertificatesText] = useState(() => certificatesToText(coach?.certificates))
  const galleryPreview = useMemo(() => parseGalleryText(galleryText), [galleryText])
  const certificatesPreview = useMemo(() => parseCertificatesText(certificatesText), [certificatesText])

  const [sessionPrice, setSessionPrice] = useState(coach?.sessionPrice ? String(coach.sessionPrice) : '350000')
  const [monthlyPackagePrice, setMonthlyPackagePrice] = useState(coach?.monthlyPackagePrice ? String(coach.monthlyPackagePrice) : '1200000')
  const [vipPackagePrice, setVipPackagePrice] = useState(coach?.vipPackagePrice ? String(coach.vipPackagePrice) : '2400000')
  const [pkgRows, setPkgRows] = useState(() => initialPackages(coach))

  const [maxCapacity, setMaxCapacity] = useState(coach?.maxCapacity ? String(coach.maxCapacity) : '20')
  const [commissionPct, setCommissionPct] = useState(coach?.commissionPct ? String(coach.commissionPct) : '15')

  const [gymClasses, setGymClasses] = useState(() => (Array.isArray(coach?.gymClasses) ? coach.gymClasses : []))
  const [honors, setHonors] = useState(() => (Array.isArray(coach?.honors) ? coach.honors : []))
  const [careerTimeline, setCareerTimeline] = useState(() => (Array.isArray(coach?.careerTimeline) ? coach.careerTimeline : []))
  const [caseStudies, setCaseStudies] = useState(() => (Array.isArray(coach?.caseStudies) ? coach.caseStudies : []))

  const [phone, setPhone] = useState(coach?.phone || '')
  const [email, setEmail] = useState(coach?.email || '')
  const [instagram, setInstagram] = useState(coach?.instagram || '')
  const [telegram, setTelegram] = useState(coach?.telegram || '')
  const [whatsapp, setWhatsapp] = useState(coach?.whatsapp || '')
  const [bale, setBale] = useState(coach?.bale || '')
  const [tiktok, setTiktok] = useState(coach?.tiktok || '')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach?.showInDedicatedSheet !== false)
  const [featured, setFeatured] = useState(coach?.featured === true)
  const [solarEnabled, setSolarEnabled] = useState(coach?.solarEnabled === true)
  const [solarPublic, setSolarPublic] = useState(coach?.solarPublic === true)
  const [joinDate, setJoinDate] = useState(coach?.joinDate || persianToday())
  const [status, setStatus] = useState(coach?.status || 'verified')

  const [submitting, setSubmitting] = useState(false)

  const setHeadlinePrice = (key, value) => {
    if (key === 'sessionPrice') setSessionPrice(value)
    if (key === 'monthlyPackagePrice') setMonthlyPackagePrice(value)
    if (key === 'vipPackagePrice') setVipPackagePrice(value)
    const pkgId = HEADLINE_TO_PACKAGE[key]
    setPkgRows(rows => rows.map(row => (row.id === pkgId ? { ...row, price: Number(value) || 0 } : row)))
  }

  const updatePkg = (index, key, value) => {
    setPkgRows(rows => rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)))
  }

  const addPkg = () => {
    setPkgRows(rows => [
      ...rows,
      {
        id: `pkg_${Date.now()}`,
        title: '',
        period: 'ماهانه',
        desc: '',
        category: 'workout',
        price: 0,
        active: true,
      },
    ])
  }

  const removePkg = index => {
    setPkgRows(rows => rows.filter((_, i) => i !== index))
  }

  const addService = label => {
    const value = String(label || '').trim()
    if (!value) return
    setServices(list => (list.includes(value) ? list : [...list, value]))
  }

  const removeService = index => setServices(list => list.filter((_, i) => i !== index))

  const toggleService = label => {
    setServices(list => (list.includes(label) ? list.filter(item => item !== label) : [...list, label]))
  }

  const completion = coachCompletion({
    name,
    specialty,
    location,
    photoUrl,
    bio,
    aboutStructured,
    services,
    gallery: galleryPreview,
    certificates: certificatesPreview,
    packages: pkgRows,
    maxCapacity,
    gymClasses,
    honors,
    careerTimeline,
    caseStudies,
    phone,
    email,
    instagram,
    telegram,
    whatsapp,
    bale,
    tiktok,
  })

  const jumpToMissing = item => {
    if (item?.tab) setActiveTab(item.tab)
  }

  const handleSubmit = async e => {
    e?.preventDefault()
    if (!name.trim()) {
      setActiveTab('identity')
      toast('نام مربی الزامی است.')
      return
    }
    try {
      setSubmitting(true)
      const structuredYears = Number(toEnglishDigits(aboutStructured?.experienceYears))
      const payload = {
        id: coach?.id,
        userId: coach?.userId,
        status,
        name: name.trim(),
        specialty: specialty.trim() || 'بدنسازی و فیتنس',
        category,
        location: location.trim(),
        photoUrl: photoUrl.trim(),
        bio: bio.trim(),
        aboutStructured: aboutStructured || null,
        sessionPrice: Number(sessionPrice) || 350000,
        monthlyPackagePrice: Number(monthlyPackagePrice) || 1200000,
        vipPackagePrice: Number(vipPackagePrice) || 2400000,
        phone: cleanPhoneNumber(phone),
        email: email.trim(),
        commissionPct: Number(commissionPct) || 15,
        maxCapacity: Number(maxCapacity) || 20,
        showInDedicatedSheet,
        featured,
        solarEnabled,
        solarPublic: solarEnabled && solarPublic,
        instagram: cleanSocialHandle(instagram),
        telegram: cleanSocialHandle(telegram),
        whatsapp: cleanPhoneNumber(whatsapp),
        bale: cleanSocialHandle(bale),
        tiktok: cleanSocialHandle(tiktok),
        experienceYears: structuredYears || Number(coach?.experienceYears) || 5,
        classesCount: gymClasses.length || Number(coach?.classesCount) || 1,
        joinDate: joinDate.trim(),
        services,
        gallery: normalizeGallery(galleryPreview),
        certificates: normalizeCertificates(certificatesPreview),
        packages: pkgRows
          .filter(pkg => pkg.title.trim())
          .map(pkg => ({
            id: pkg.id,
            title: pkg.title.trim(),
            name: pkg.title.trim(),
            period: pkg.period || 'ماهانه',
            desc: (pkg.desc || '').trim(),
            description: (pkg.desc || '').trim(),
            category: pkg.category || 'workout',
            price: Number(pkg.price) || 0,
            active: pkg.active !== false,
          })),
        gymClasses,
        honors,
        careerTimeline,
        caseStudies,
      }
      await api('/api/admin/coaches/save', { method: 'POST', body: JSON.stringify(payload) })
      toast(isEditing ? 'پروفایل مربی با موفقیت بروزرسانی و منتشر شد.' : 'مربی جدید با موفقیت ثبت شد.')
      onSaved?.()
      onClose?.()
    } catch (err) {
      toast(err?.message || 'خطا در ثبت پروفایل مربی')
    } finally {
      setSubmitting(false)
    }
  }

  return {
    isEditing,
    activeTab,
    setActiveTab,
    name,
    setName,
    specialty,
    setSpecialty,
    category,
    setCategory,
    location,
    setLocation,
    photoUrl,
    setPhotoUrl,
    bio,
    setBio,
    aboutStructured,
    setAboutStructured,
    services,
    setServices,
    addService,
    removeService,
    toggleService,
    galleryText,
    setGalleryText,
    galleryPreview,
    certificatesText,
    setCertificatesText,
    certificatesPreview,
    sessionPrice,
    setHeadlinePrice,
    monthlyPackagePrice,
    vipPackagePrice,
    maxCapacity,
    setMaxCapacity,
    commissionPct,
    setCommissionPct,
    pkgRows,
    updatePkg,
    addPkg,
    removePkg,
    gymClasses,
    setGymClasses,
    honors,
    setHonors,
    careerTimeline,
    setCareerTimeline,
    caseStudies,
    setCaseStudies,
    phone,
    setPhone,
    email,
    setEmail,
    instagram,
    setInstagram,
    telegram,
    setTelegram,
    whatsapp,
    setWhatsapp,
    bale,
    setBale,
    tiktok,
    setTiktok,
    showInDedicatedSheet,
    setShowInDedicatedSheet,
    featured,
    setFeatured,
    solarEnabled,
    setSolarEnabled,
    solarPublic,
    setSolarPublic,
    joinDate,
    setJoinDate,
    status,
    setStatus,
    submitting,
    completion,
    jumpToMissing,
    handleSubmit,
    toast,
  }
}
