import { useMemo, useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { profileOf } from '@shared/lib/profile/profile-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  certificatesToText,
  galleryToText,
  normalizeCertificates,
  normalizeGallery,
  parseCertificatesText,
  parseGalleryText,
} from '@domains/coaching/lib/coach-media.js'
import CoachProfileSettingsHeader from './components/CoachProfileSettingsHeader.jsx'
import CoachPackagesTab from './components/CoachPackagesTab.jsx'
import CoachHonorsTab from './components/CoachHonorsTab.jsx'
import CoachCaseStudiesTab from './components/CoachCaseStudiesTab.jsx'
import CoachSubscriptionsTab from './components/CoachSubscriptionsTab.jsx'
import CoachProfileInfoTab from './components/CoachProfileInfoTab.jsx'
import CoachSocialTab from './components/CoachSocialTab.jsx'
import CoachCareerTimelineTab from './components/CoachCareerTimelineTab.jsx'

import { PRODUCT_CATEGORIES } from './constants/coach-profile-constants.js'

export { PRODUCT_CATEGORIES }

export default function CoachProfileSettingsModal(props) {
  if (!props.isOpen || !props.coach) return null
  return <CoachProfileSettingsModalContent {...props} />
}

function CoachProfileSettingsModalContent({
  coach,
  isOpen,
  onClose,
  onCoachUpdated,
  toast,
}) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const accountPhotoUrl = profileOf(S, user).photoUrl || user?.photoUrl || user?.avatarUrl || ''

  // Active Tab: 'profile' | 'packages' | 'honors' | 'history'
  const [activeTab, setActiveTab] = useState('profile')

  // Pending Request Tracking
  const [pendingRequest, setPendingRequest] = useState(null)
  const [loadingPendingRequest, setLoadingPendingRequest] = useState(false)

  // Coach Identity & BioPad Core Fields
  const [name, setName] = useState(coach.name || '')
  const [category, setCategory] = useState(coach.category || 'crossfit')
  const [location, setLocation] = useState(coach.location || coach.gym || '')
  const [maxCapacity, setMaxCapacity] = useState(coach.maxCapacity || coach.capacity || 20)
  const [phone, setPhone] = useState(coach.phone || '')
  const [email, setEmail] = useState(coach.email || '')
  const [tiktok, setTiktok] = useState(coach.tiktok || '')

  // Profile Fields
  const [photoUrl, setPhotoUrl] = useState(coach.photoUrl || coach.avatarUrl || accountPhotoUrl)
  const [cardPhotoUrl, setCardPhotoUrl] = useState(coach.cardPhotoUrl || '')
  const [experienceYears, setExperienceYears] = useState(coach.experienceYears ?? '')
  const [classesCount, setClassesCount] = useState(coach.classesCount ?? '')
  const [onlineTrainees, setOnlineTrainees] = useState(coach.onlineTrainees ?? '')
  const [virtualUsersCount, setVirtualUsersCount] = useState(coach.virtualUsersCount ?? '')
  const [bio, setBio] = useState(coach.bio || '')
  const [aboutStructured, setAboutStructured] = useState(() => coach.aboutStructured || null)
  const [specialty, setSpecialty] = useState(coach.specialty || '')
  const [servicesText, setServicesText] = useState(() =>
    Array.isArray(coach.services) ? coach.services.join('\n') : ''
  )
  const [galleryText, setGalleryText] = useState(() => galleryToText(coach.gallery))
  const [certificatesText, setCertificatesText] = useState(() => certificatesToText(coach.certificates))
  const galleryPreview = useMemo(() => parseGalleryText(galleryText), [galleryText])
  const certificatesPreview = useMemo(() => parseCertificatesText(certificatesText), [certificatesText])
  const [instagram, setInstagram] = useState(coach.instagram || '')
  const [telegram, setTelegram] = useState(coach.telegram || '')
  const [whatsapp, setWhatsapp] = useState(coach.whatsapp || '')
  const [bale, setBale] = useState(coach.bale || '')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(
    coach.showInDedicatedSheet !== false || Boolean(coach.isNewDraft)
  )

  // Honors & Achievements State
  const [honors, setHonors] = useState(() => Array.isArray(coach.honors) ? coach.honors : [])
  const [isHonorFormOpen, setIsHonorFormOpen] = useState(false)
  const [editingHonorId, setEditingHonorId] = useState(null)
  const [formHonorTitle, setFormHonorTitle] = useState('')
  const [formHonorIssuer, setFormHonorIssuer] = useState('')
  const [formHonorYear, setFormHonorYear] = useState('۱۴۰۳')
  const [formHonorType, setFormHonorType] = useState('gold_medal')
  const [formHonorRank, setFormHonorRank] = useState('مدال طلا')

  // Case Studies & Transformations State
  const [caseStudies, setCaseStudies] = useState(() => Array.isArray(coach.caseStudies) ? coach.caseStudies : [])
  const [isCaseStudyFormOpen, setIsCaseStudyFormOpen] = useState(false)
  const [editingCaseStudyId, setEditingCaseStudyId] = useState(null)
  const [formCsName, setFormCsName] = useState('')
  const [formCsRole, setFormCsRole] = useState('')
  const [formCsCategory, setFormCsCategory] = useState('چربی‌سوزی و عضله‌سازی')
  const [formCsDurationWeeks, setFormCsDurationWeeks] = useState('12')
  const [formCsStartWeight, setFormCsStartWeight] = useState('')
  const [formCsEndWeight, setFormCsEndWeight] = useState('')
  const [formCsStartFat, setFormCsStartFat] = useState('')
  const [formCsEndFat, setFormCsEndFat] = useState('')
  const [formCsBeforePhoto, setFormCsBeforePhoto] = useState('')
  const [formCsAfterPhoto, setFormCsAfterPhoto] = useState('')
  const [formCsStory, setFormCsStory] = useState('')
  const [formCsKeyResultsText, setFormCsKeyResultsText] = useState('')

  // Career Timeline & Club Tenures State
  const [careerTimeline, setCareerTimeline] = useState(() => Array.isArray(coach.careerTimeline) ? coach.careerTimeline : [])
  const [isCareerFormOpen, setIsCareerFormOpen] = useState(false)
  const [editingCareerId, setEditingCareerId] = useState(null)
  const [formClub, setFormClub] = useState('')
  const [formRole, setFormRole] = useState('')
  const [formPeriod, setFormPeriod] = useState('')
  const [formIsCurrent, setFormIsCurrent] = useState(false)
  const [formLocation, setFormLocation] = useState('')
  const [careerDescription, setCareerDescription] = useState('')
  const [formHighlightsText, setFormHighlightsText] = useState('')

  // Check pending update request from backend
  useEffect(() => {
    let active = true
    const checkPending = async () => {
      try {
        setLoadingPendingRequest(true)
        const res = await api(`/api/coach/profile-request?coachId=${encodeURIComponent(coach.id)}`)
        if (active && res?.request) {
          setPendingRequest(res.request)
        }
      } catch {
        // quiet catch
      } finally {
        if (active) setLoadingPendingRequest(false)
      }
    }
    checkPending()
    return () => { active = false }
  }, [coach.id])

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

  // Honors CRUD Handlers
  const handleOpenAddHonor = () => {
    setEditingHonorId(null)
    setFormHonorTitle('')
    setFormHonorIssuer('')
    setFormHonorYear('۱۴۰۳')
    setFormHonorType('gold_medal')
    setFormHonorRank('مدال طلا')
    setIsHonorFormOpen(true)
  }

  const handleOpenEditHonor = (h) => {
    setEditingHonorId(h.id)
    setFormHonorTitle(h.title || '')
    setFormHonorIssuer(h.issuer || '')
    setFormHonorYear(h.year || '۱۴۰۳')
    setFormHonorType(h.type || 'gold_medal')
    setFormHonorRank(h.rank || 'مدال طلا')
    setIsHonorFormOpen(true)
  }

  const handleSaveHonorForm = (e) => {
    e.preventDefault()
    if (!formHonorTitle.trim()) {
      toast?.('لطفاً عنوان افتخار یا مدال را وارد کنید.')
      return
    }
    if (editingHonorId) {
      setHonors(prev =>
        prev.map(h =>
          h.id === editingHonorId
            ? {
                ...h,
                title: formHonorTitle.trim(),
                issuer: formHonorIssuer.trim(),
                year: formHonorYear.trim(),
                type: formHonorType,
                rank: formHonorRank.trim(),
              }
            : h
        )
      )
      toast?.('دستاورد بروزرسانی شد.')
    } else {
      const newHonor = {
        id: `hnr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: formHonorTitle.trim(),
        issuer: formHonorIssuer.trim(),
        year: formHonorYear.trim(),
        type: formHonorType,
        rank: formHonorRank.trim(),
      }
      setHonors(prev => [...prev, newHonor])
      toast?.('دستاورد جدید افزوده شد.')
    }
    setIsHonorFormOpen(false)
  }

  const handleDeleteHonor = (id, title) => {
    if (!confirm(`آیا از حذف «${title}» اطمینان دارید؟`)) return
    setHonors(prev => prev.filter(h => h.id !== id))
    toast?.('دستاورد حذف شد.')
  }

  // Case Studies CRUD Handlers
  const handleOpenAddCaseStudy = () => {
    setEditingCaseStudyId(null)
    setFormCsName('')
    setFormCsRole('')
    setFormCsCategory('چربی‌سوزی و عضله‌سازی')
    setFormCsDurationWeeks('12')
    setFormCsStartWeight('')
    setFormCsEndWeight('')
    setFormCsStartFat('')
    setFormCsEndFat('')
    setFormCsBeforePhoto('')
    setFormCsAfterPhoto('')
    setFormCsStory('')
    setFormCsKeyResultsText('')
    setIsCaseStudyFormOpen(true)
  }

  const handleOpenEditCaseStudy = (cs) => {
    setEditingCaseStudyId(cs.id)
    setFormCsName(cs.traineeName || '')
    setFormCsRole(cs.traineeRole || '')
    setFormCsCategory(cs.category || 'چربی‌سوزی و عضله‌سازی')
    setFormCsDurationWeeks(String(cs.durationWeeks || '12'))
    setFormCsStartWeight(cs.startWeight ? String(cs.startWeight) : '')
    setFormCsEndWeight(cs.endWeight ? String(cs.endWeight) : '')
    setFormCsStartFat(cs.startFatPct ? String(cs.startFatPct) : '')
    setFormCsEndFat(cs.endFatPct ? String(cs.endFatPct) : '')
    setFormCsBeforePhoto(cs.beforePhoto || '')
    setFormCsAfterPhoto(cs.afterPhoto || '')
    setFormCsStory(cs.story || '')
    setFormCsKeyResultsText(Array.isArray(cs.keyResults) ? cs.keyResults.join('\n') : '')
    setIsCaseStudyFormOpen(true)
  }

  const handleSaveCaseStudyForm = (e) => {
    e?.preventDefault()
    if (!formCsName.trim()) {
      toast?.('لطفاً نام یا شناسه شاگرد را وارد کنید.')
      return
    }
    if (!formCsBeforePhoto.trim() || !formCsAfterPhoto.trim()) {
      toast?.('لطفاً لینک تصاویر قبل و بعد از دوره را وارد نمایید.')
      return
    }
    if (!formCsStory.trim()) {
      toast?.('لطفاً توضیحی درباره روند تمرین و نحوه تحول شاگرد بنویسید.')
      return
    }

    const keyResults = formCsKeyResultsText
      .split('\n')
      .map(k => k.trim())
      .filter(Boolean)

    const weeks = Number(formCsDurationWeeks) || 12

    const studyData = {
      traineeName: formCsName.trim(),
      traineeRole: formCsRole.trim(),
      category: formCsCategory.trim(),
      durationWeeks: weeks,
      durationText: `${toPersianDigits(weeks)} هفته`,
      startWeight: formCsStartWeight ? Number(formCsStartWeight) : null,
      endWeight: formCsEndWeight ? Number(formCsEndWeight) : null,
      startFatPct: formCsStartFat ? Number(formCsStartFat) : null,
      endFatPct: formCsEndFat ? Number(formCsEndFat) : null,
      beforePhoto: formCsBeforePhoto.trim(),
      afterPhoto: formCsAfterPhoto.trim(),
      story: formCsStory.trim(),
      keyResults: keyResults.length ? keyResults : ['بهبود فرم بدنی و تغییرات مستند'],
      completedDate: '۱۴۰۴',
    }

    if (editingCaseStudyId) {
      setCaseStudies(prev =>
        prev.map(item => (item.id === editingCaseStudyId ? { ...item, ...studyData } : item))
      )
      toast?.('کیس‌استادی بروزرسانی شد.')
    } else {
      const newStudy = {
        id: `cs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ...studyData,
      }
      setCaseStudies(prev => [...prev, newStudy])
      toast?.('کیس‌استادی جدید افزوده شد.')
    }
    setIsCaseStudyFormOpen(false)
  }

  const handleDeleteCaseStudy = (id, name) => {
    if (!confirm(`آیا از حذف کیس‌استادی «${name}» اطمینان دارید؟`)) return
    setCaseStudies(prev => prev.filter(c => c.id !== id))
    toast?.('کیس‌استادی حذف شد.')
  }

  // Career Timeline Handlers
  const handleOpenAddCareer = () => {
    setEditingCareerId(null)
    setFormClub('')
    setFormRole('')
    setFormPeriod('')
    setFormIsCurrent(false)
    setFormLocation('')
    setCareerDescription('')
    setFormHighlightsText('')
    setIsCareerFormOpen(true)
  }

  const handleOpenEditCareer = (item) => {
    setEditingCareerId(item.id)
    setFormClub(item.club || '')
    setFormRole(item.role || '')
    setFormPeriod(item.period || '')
    setFormIsCurrent(Boolean(item.isCurrent))
    setFormLocation(item.location || '')
    setCareerDescription(item.description || '')
    setFormHighlightsText(Array.isArray(item.highlights) ? item.highlights.join('\n') : '')
    setIsCareerFormOpen(true)
  }

  const handleSaveCareerForm = (e) => {
    e?.preventDefault()
    if (!formClub.trim()) {
      toast?.('لطفاً نام باشگاه را وارد کنید.')
      return
    }
    if (!formRole.trim()) {
      toast?.('لطفاً سمت مربیگری را وارد کنید.')
      return
    }
    const highlights = formHighlightsText
      .split('\n')
      .map(h => h.trim())
      .filter(Boolean)

    if (editingCareerId) {
      setCareerTimeline(prev =>
        prev.map(item =>
          item.id === editingCareerId
            ? {
                ...item,
                club: formClub.trim(),
                role: formRole.trim(),
                period: formPeriod.trim(),
                isCurrent: formIsCurrent,
                location: formLocation.trim(),
                description: careerDescription.trim(),
                highlights,
              }
            : (formIsCurrent ? { ...item, isCurrent: false } : item)
        )
      )
      toast?.('سابقه باشگاهی به‌روزرسانی شد.')
    } else {
      const newItem = {
        id: `career_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        club: formClub.trim(),
        role: formRole.trim(),
        period: formPeriod.trim(),
        isCurrent: formIsCurrent,
        location: formLocation.trim(),
        description: careerDescription.trim(),
        highlights,
      }
      setCareerTimeline(prev => {
        const next = formIsCurrent ? prev.map(it => ({ ...it, isCurrent: false })) : [...prev]
        return [newItem, ...next]
      })
      toast?.('سابقه باشگاهی جدید اضافه شد.')
    }
    setIsCareerFormOpen(false)
  }

  const handleDeleteCareer = (id, clubName) => {
    if (!confirm(`آیا از حذف سابقه «${clubName}» اطمینان دارید؟`)) return
    setCareerTimeline(prev => prev.filter(item => item.id !== id))
    toast?.('سابقه باشگاهی حذف شد.')
  }

  // Final Save to Backend API (Dispatches update request for admin review and approval)
  const handleSaveAll = async () => {
    setSaving(true)
    try {
      // Derive sessionPrice, monthlyPackagePrice, vipPackagePrice for compatibility
      const sessionPkg = packages.find(p => p.id === 'single_session' || p.category === 'private_session')
      const monthlyPkg = packages.find(p => p.id === 'monthly_plan' || p.category === 'combo')
      const vipPkg = packages.find(p => p.id === 'vip_coaching' || p.category === 'vip')

      const parsedServices = servicesText
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean)

      const changes = {
        name: name.trim(),
        category,
        location: location.trim(),
        maxCapacity: Number(maxCapacity) || 20,
        phone: phone.trim(),
        email: email.trim(),
        tiktok: tiktok.trim(),
        photoUrl: photoUrl.trim(),
        cardPhotoUrl: cardPhotoUrl.trim(),
        experienceYears: experienceYears === '' ? undefined : Number(experienceYears) || 0,
        classesCount: classesCount === '' ? undefined : Number(classesCount) || 0,
        onlineTrainees: onlineTrainees === '' ? undefined : Number(onlineTrainees) || 0,
        virtualUsersCount: virtualUsersCount === '' ? undefined : Number(virtualUsersCount) || 0,
        bio: bio.trim(),
        aboutStructured: aboutStructured || undefined,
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
        honors,
        caseStudies,
        careerTimeline,
        gymClasses: Array.isArray(coach.gymClasses) ? coach.gymClasses : [],
        services: parsedServices.length ? parsedServices : (coach.services || []),
      }

      const res = await api('/api/coach/profile-request', {
        method: 'POST',
        body: JSON.stringify({
          coachId: coach.id,
          userId: coach.userId,
          name: name.trim() || coach.name,
          changes,
        }),
      })

      if (res?.ok) {
        toast?.('درخواست و مشخصات مربیگری با موفقیت ثبت شد و در صف بررسی و تایید نهایی ادمین قرار گرفت.')
        setPendingRequest(res.request)
        const updatedCoach = {
          ...(res.coach || coach),
          name: name.trim() || coach.name,
          category,
          location: location.trim(),
          maxCapacity: Number(maxCapacity) || 20,
          phone: phone.trim(),
          email: email.trim(),
          tiktok: tiktok.trim(),
          careerTimeline,
          packages,
          honors,
          caseStudies,
          bio: bio.trim(),
          specialty: specialty.trim(),
          photoUrl: photoUrl.trim(),
          cardPhotoUrl: cardPhotoUrl.trim(),
          experienceYears: experienceYears === '' ? coach.experienceYears : Number(experienceYears) || 0,
          classesCount: classesCount === '' ? coach.classesCount : Number(classesCount) || 0,
          onlineTrainees: onlineTrainees === '' ? coach.onlineTrainees : Number(onlineTrainees) || 0,
          virtualUsersCount: virtualUsersCount === '' ? coach.virtualUsersCount : Number(virtualUsersCount) || 0,
          hasPendingUpdate: true,
        }
        onCoachUpdated?.(updatedCoach)
        onClose()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در ثبت درخواست ویرایش اطلاعات مربی')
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
    <div className="fixed inset-0 z-50 bg-[var(--surface-card)] flex flex-col">
      <div className="w-full h-full overflow-y-auto no-scrollbar bg-[var(--surface-card)] p-4 sm:p-6 md:p-8 space-y-5 text-start font-sans">
        <div className="w-full max-w-5xl mx-auto space-y-5 pb-12">
          <CoachProfileSettingsHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onClose={onClose}
          pendingRequest={pendingRequest}
          packages={packages}
          honors={honors}
          caseStudies={caseStudies}
          careerTimeline={careerTimeline}
        />

        {/* TAB 1: PACKAGES & PRODUCTS MANAGEMENT */}
        {activeTab === 'packages' && (
          <CoachPackagesTab
            editingProductId={editingProductId}
            formCategory={formCategory}
            formDescription={formDescription}
            formDiscount={formDiscount}
            formDiscountActive={formDiscountActive}
            formName={formName}
            formPrice={formPrice}
            formProductActive={formProductActive}
            handleDeleteProduct={handleDeleteProduct}
            handleOpenAddProduct={handleOpenAddProduct}
            handleOpenEditProduct={handleOpenEditProduct}
            handleSaveProductForm={handleSaveProductForm}
            handleToggleProductActive={handleToggleProductActive}
            isProductFormOpen={isProductFormOpen}
            packages={packages}
            setFormCategory={setFormCategory}
            setFormDescription={setFormDescription}
            setFormDiscount={setFormDiscount}
            setFormDiscountActive={setFormDiscountActive}
            setFormName={setFormName}
            setFormPrice={setFormPrice}
            setFormProductActive={setFormProductActive}
            setIsProductFormOpen={setIsProductFormOpen}
          />
        )}

        {/* TAB 2: HONORS & ACHIEVEMENTS */}
        {activeTab === 'honors' && (
          <CoachHonorsTab
            editingHonorId={editingHonorId}
            formHonorIssuer={formHonorIssuer}
            formHonorRank={formHonorRank}
            formHonorTitle={formHonorTitle}
            formHonorType={formHonorType}
            formHonorYear={formHonorYear}
            handleDeleteHonor={handleDeleteHonor}
            handleOpenAddHonor={handleOpenAddHonor}
            handleOpenEditHonor={handleOpenEditHonor}
            handleSaveHonorForm={handleSaveHonorForm}
            honors={honors}
            isHonorFormOpen={isHonorFormOpen}
            setFormHonorIssuer={setFormHonorIssuer}
            setFormHonorRank={setFormHonorRank}
            setFormHonorTitle={setFormHonorTitle}
            setFormHonorType={setFormHonorType}
            setFormHonorYear={setFormHonorYear}
            setIsHonorFormOpen={setIsHonorFormOpen}
          />
        )}

        {/* TAB: CASE STUDIES & TRANSFORMATIONS MANAGEMENT */}
        {activeTab === 'case-studies' && (
          <CoachCaseStudiesTab
            caseStudies={caseStudies}
            editingCaseStudyId={editingCaseStudyId}
            formCsAfterPhoto={formCsAfterPhoto}
            formCsBeforePhoto={formCsBeforePhoto}
            formCsCategory={formCsCategory}
            formCsDurationWeeks={formCsDurationWeeks}
            formCsEndFat={formCsEndFat}
            formCsEndWeight={formCsEndWeight}
            formCsKeyResultsText={formCsKeyResultsText}
            formCsName={formCsName}
            formCsRole={formCsRole}
            formCsStartFat={formCsStartFat}
            formCsStartWeight={formCsStartWeight}
            formCsStory={formCsStory}
            handleDeleteCaseStudy={handleDeleteCaseStudy}
            handleOpenAddCaseStudy={handleOpenAddCaseStudy}
            handleOpenEditCaseStudy={handleOpenEditCaseStudy}
            handleSaveCaseStudyForm={handleSaveCaseStudyForm}
            isCaseStudyFormOpen={isCaseStudyFormOpen}
            setFormCsAfterPhoto={setFormCsAfterPhoto}
            setFormCsBeforePhoto={setFormCsBeforePhoto}
            setFormCsCategory={setFormCsCategory}
            setFormCsDurationWeeks={setFormCsDurationWeeks}
            setFormCsEndFat={setFormCsEndFat}
            setFormCsEndWeight={setFormCsEndWeight}
            setFormCsKeyResultsText={setFormCsKeyResultsText}
            setFormCsName={setFormCsName}
            setFormCsRole={setFormCsRole}
            setFormCsStartFat={setFormCsStartFat}
            setFormCsStartWeight={setFormCsStartWeight}
            setFormCsStory={setFormCsStory}
            setIsCaseStudyFormOpen={setIsCaseStudyFormOpen}
          />
        )}

        {/* TAB: CAREER TIMELINE & CLUB TENURES */}
        {activeTab === 'career' && (
          <CoachCareerTimelineTab
            careerTimeline={careerTimeline}
            editingCareerId={editingCareerId}
            formClub={formClub}
            formDescription={careerDescription}
            formHighlightsText={formHighlightsText}
            formIsCurrent={formIsCurrent}
            formLocation={formLocation}
            formPeriod={formPeriod}
            formRole={formRole}
            handleDeleteCareer={handleDeleteCareer}
            handleOpenAddCareer={handleOpenAddCareer}
            handleOpenEditCareer={handleOpenEditCareer}
            handleSaveCareerForm={handleSaveCareerForm}
            isCareerFormOpen={isCareerFormOpen}
            setFormClub={setFormClub}
            setFormDescription={setCareerDescription}
            setFormHighlightsText={setFormHighlightsText}
            setFormIsCurrent={setFormIsCurrent}
            setFormLocation={setFormLocation}
            setFormPeriod={setFormPeriod}
            setFormRole={setFormRole}
            setIsCareerFormOpen={setIsCareerFormOpen}
          />
        )}

        {/* TAB 3: SUBSCRIPTION HISTORY */}
        {activeTab === 'history' && (
          <CoachSubscriptionsTab
            filteredSubscriptions={filteredSubscriptions}
            historyFilter={historyFilter}
            historySearch={historySearch}
            loadSubscriptions={loadSubscriptions}
            loadingHistory={loadingHistory}
            setHistoryFilter={setHistoryFilter}
            setHistorySearch={setHistorySearch}
          />
        )}

        {/* TAB 3: COACH PROFILE INFO */}
        {activeTab === 'profile' && (
          <CoachProfileInfoTab
            aboutStructured={aboutStructured}
            bale={bale}
            bio={bio}
            cardPhotoUrl={cardPhotoUrl}
            category={category}
            certificatesPreview={certificatesPreview}
            certificatesText={certificatesText}
            classesCount={classesCount}
            experienceYears={experienceYears}
            galleryPreview={galleryPreview}
            galleryText={galleryText}
            instagram={instagram}
            location={location}
            maxCapacity={maxCapacity}
            name={name}
            onlineTrainees={onlineTrainees}
            photoUrl={photoUrl}
            servicesText={servicesText}
            setAboutStructured={setAboutStructured}
            setBale={setBale}
            setBio={setBio}
            setCardPhotoUrl={setCardPhotoUrl}
            setCategory={setCategory}
            setCertificatesText={setCertificatesText}
            setClassesCount={setClassesCount}
            setExperienceYears={setExperienceYears}
            setGalleryText={setGalleryText}
            setInstagram={setInstagram}
            setLocation={setLocation}
            setMaxCapacity={setMaxCapacity}
            setName={setName}
            setOnlineTrainees={setOnlineTrainees}
            setPhotoUrl={setPhotoUrl}
            setServicesText={setServicesText}
            setShowInDedicatedSheet={setShowInDedicatedSheet}
            setSpecialty={setSpecialty}
            setTelegram={setTelegram}
            setVirtualUsersCount={setVirtualUsersCount}
            setWhatsapp={setWhatsapp}
            showInDedicatedSheet={showInDedicatedSheet}
            specialty={specialty}
            telegram={telegram}
            toast={toast}
            virtualUsersCount={virtualUsersCount}
            whatsapp={whatsapp}
          />
        )}

        {/* TAB 4: SOCIAL NETWORKS & CHANNELS */}
        {activeTab === 'socials' && (
          <CoachSocialTab
            bale={bale}
            email={email}
            instagram={instagram}
            phone={phone}
            setBale={setBale}
            setEmail={setEmail}
            setInstagram={setInstagram}
            setPhone={setPhone}
            setTelegram={setTelegram}
            setTiktok={setTiktok}
            setWhatsapp={setWhatsapp}
            telegram={telegram}
            tiktok={tiktok}
            whatsapp={whatsapp}
          />
        )}

        {/* Modal Footer Buttons */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {saving ? (
              <span>در حال ارسال درخواست ویرایش...</span>
            ) : (
              <>
                <Icon name="check" size={14} />
                <span>ثبت و ارسال جهت تایید نهایی ادمین</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
          >
            انصراف
          </button>
        </div>
        </div>
      </div>
    </div>
  )
}
