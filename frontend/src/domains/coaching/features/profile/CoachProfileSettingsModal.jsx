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
import CoachProfileModalTabs from './CoachProfileModalTabs.jsx'
import { buildCoachProfileChanges, buildUpdatedCoachPreview } from './coach-profile-payload.js'

import { PRODUCT_CATEGORIES } from './constants/coach-profile-constants.js'
import { buildInitialCoachPackages } from './constants/coach-initial-packages.js'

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
  const [packages, setPackages] = useState(() => buildInitialCoachPackages(coach))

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
      const fields = {
        coach, name, category, location, maxCapacity, phone, email, tiktok,
        photoUrl, cardPhotoUrl, experienceYears, classesCount, onlineTrainees,
        virtualUsersCount, bio, aboutStructured, specialty, servicesText,
        galleryPreview, certificatesPreview, instagram, telegram, whatsapp,
        bale, showInDedicatedSheet, packages, honors, caseStudies, careerTimeline,
      }
      const changes = buildCoachProfileChanges(fields)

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
        onCoachUpdated?.(buildUpdatedCoachPreview(res.coach || coach, fields))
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

        <CoachProfileModalTabs
          activeTab={activeTab}
          packagesProps={{
            editingProductId, formCategory, formDescription, formDiscount, formDiscountActive,
            formName, formPrice, formProductActive, handleDeleteProduct, handleOpenAddProduct,
            handleOpenEditProduct, handleSaveProductForm, handleToggleProductActive,
            isProductFormOpen, packages, setFormCategory, setFormDescription, setFormDiscount,
            setFormDiscountActive, setFormName, setFormPrice, setFormProductActive, setIsProductFormOpen,
          }}
          honorsProps={{
            editingHonorId, formHonorIssuer, formHonorRank, formHonorTitle, formHonorType,
            formHonorYear, handleDeleteHonor, handleOpenAddHonor, handleOpenEditHonor,
            handleSaveHonorForm, honors, isHonorFormOpen, setFormHonorIssuer, setFormHonorRank,
            setFormHonorTitle, setFormHonorType, setFormHonorYear, setIsHonorFormOpen,
          }}
          caseStudiesProps={{
            caseStudies, editingCaseStudyId, formCsAfterPhoto, formCsBeforePhoto, formCsCategory,
            formCsDurationWeeks, formCsEndFat, formCsEndWeight, formCsKeyResultsText, formCsName,
            formCsRole, formCsStartFat, formCsStartWeight, formCsStory, handleDeleteCaseStudy,
            handleOpenAddCaseStudy, handleOpenEditCaseStudy, handleSaveCaseStudyForm,
            isCaseStudyFormOpen, setFormCsAfterPhoto, setFormCsBeforePhoto, setFormCsCategory,
            setFormCsDurationWeeks, setFormCsEndFat, setFormCsEndWeight, setFormCsKeyResultsText,
            setFormCsName, setFormCsRole, setFormCsStartFat, setFormCsStartWeight, setFormCsStory,
            setIsCaseStudyFormOpen,
          }}
          careerProps={{
            careerTimeline, editingCareerId, formClub, formDescription: careerDescription,
            formHighlightsText, formIsCurrent, formLocation, formPeriod, formRole,
            handleDeleteCareer, handleOpenAddCareer, handleOpenEditCareer, handleSaveCareerForm,
            isCareerFormOpen, setFormClub, setFormDescription: setCareerDescription,
            setFormHighlightsText, setFormIsCurrent, setFormLocation, setFormPeriod, setFormRole,
            setIsCareerFormOpen,
          }}
          historyProps={{
            filteredSubscriptions, historyFilter, historySearch, loadSubscriptions,
            loadingHistory, setHistoryFilter, setHistorySearch,
          }}
          profileProps={{
            aboutStructured, bale, bio, cardPhotoUrl, category, certificatesPreview,
            certificatesText, classesCount, experienceYears, galleryPreview, galleryText,
            instagram, location, maxCapacity, name, onlineTrainees, photoUrl, servicesText,
            setAboutStructured, setBale, setBio, setCardPhotoUrl, setCategory, setCertificatesText,
            setClassesCount, setExperienceYears, setGalleryText, setInstagram, setLocation,
            setMaxCapacity, setName, setOnlineTrainees, setPhotoUrl, setServicesText,
            setShowInDedicatedSheet, setSpecialty, setTelegram, setVirtualUsersCount, setWhatsapp,
            showInDedicatedSheet, specialty, telegram, toast, virtualUsersCount, whatsapp,
          }}
          socialProps={{
            bale, email, instagram, phone, setBale, setEmail, setInstagram, setPhone,
            setTelegram, setTiktok, setWhatsapp, telegram, tiktok, whatsapp,
          }}
        />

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
