import { useMemo, useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import { profileOf } from '@shared/lib/profile/profile-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  certificatesToText,
  galleryToText,
  parseCertificatesText,
  parseGalleryText,
} from '@domains/coaching/lib/coach-media.js'
import { buildCoachProfileChanges, buildUpdatedCoachPreview } from './coach-profile-payload.js'
import { buildInitialCoachPackages } from './constants/coach-initial-packages.js'

export function useCoachProfileSettings({ coach, onClose, onCoachUpdated, toast }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const accountPhotoUrl = profileOf(S, user).photoUrl || user?.photoUrl || user?.avatarUrl || ''

  const [activeTab, setActiveTab] = useState('profile')
  const [pendingRequest, setPendingRequest] = useState(null)

  const [name, setName] = useState(coach.name || '')
  const [category, setCategory] = useState(coach.category || 'crossfit')
  const [location, setLocation] = useState(coach.location || coach.gym || '')
  const [maxCapacity, setMaxCapacity] = useState(coach.maxCapacity || coach.capacity || 20)
  const [phone, setPhone] = useState(coach.phone || '')
  const [email, setEmail] = useState(coach.email || '')
  const [tiktok, setTiktok] = useState(coach.tiktok || '')

  const [photoUrl, setPhotoUrl] = useState(coach.photoUrl || coach.avatarUrl || accountPhotoUrl)
  const [cardPhotoUrl, setCardPhotoUrl] = useState(coach.cardPhotoUrl || '')
  const [experienceYears, setExperienceYears] = useState(coach.experienceYears ?? '')
  const [classesCount, setClassesCount] = useState(coach.classesCount ?? '')
  const [onlineTrainees, setOnlineTrainees] = useState(coach.onlineTrainees ?? '')
  const [virtualUsersCount, setVirtualUsersCount] = useState(coach.virtualUsersCount ?? '')
  const [bio, setBio] = useState(coach.bio || '')
  const [aboutStructured, setAboutStructured] = useState(() => coach.aboutStructured || null)
  const [specialty, setSpecialty] = useState(coach.specialty || '')
  const [servicesText, setServicesText] = useState(() => (Array.isArray(coach.services) ? coach.services.join('\n') : ''))
  const [galleryText, setGalleryText] = useState(() => galleryToText(coach.gallery))
  const [certificatesText, setCertificatesText] = useState(() => certificatesToText(coach.certificates))
  const galleryPreview = useMemo(() => parseGalleryText(galleryText), [galleryText])
  const certificatesPreview = useMemo(() => parseCertificatesText(certificatesText), [certificatesText])
  const [instagram, setInstagram] = useState(coach.instagram || '')
  const [telegram, setTelegram] = useState(coach.telegram || '')
  const [whatsapp, setWhatsapp] = useState(coach.whatsapp || '')
  const [bale, setBale] = useState(coach.bale || '')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach.showInDedicatedSheet !== false || Boolean(coach.isNewDraft))

  const [honors, setHonors] = useState(() => (Array.isArray(coach.honors) ? coach.honors : []))
  const [isHonorFormOpen, setIsHonorFormOpen] = useState(false)
  const [editingHonorId, setEditingHonorId] = useState(null)
  const [formHonorTitle, setFormHonorTitle] = useState('')
  const [formHonorIssuer, setFormHonorIssuer] = useState('')
  const [formHonorYear, setFormHonorYear] = useState('۱۴۰۳')
  const [formHonorType, setFormHonorType] = useState('gold_medal')
  const [formHonorRank, setFormHonorRank] = useState('مدال طلا')

  const [caseStudies, setCaseStudies] = useState(() => (Array.isArray(coach.caseStudies) ? coach.caseStudies : []))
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

  const [careerTimeline, setCareerTimeline] = useState(() => (Array.isArray(coach.careerTimeline) ? coach.careerTimeline : []))
  const [isCareerFormOpen, setIsCareerFormOpen] = useState(false)
  const [editingCareerId, setEditingCareerId] = useState(null)
  const [formClub, setFormClub] = useState('')
  const [formRole, setFormRole] = useState('')
  const [formPeriod, setFormPeriod] = useState('')
  const [formIsCurrent, setFormIsCurrent] = useState(false)
  const [formLocation, setFormLocation] = useState('')
  const [careerDescription, setCareerDescription] = useState('')
  const [formHighlightsText, setFormHighlightsText] = useState('')

  useEffect(() => {
    let active = true
    api(`/api/coach/profile-request?coachId=${encodeURIComponent(coach.id)}`)
      .then(res => { if (active && res?.request) setPendingRequest(res.request) })
      .catch(() => {})
    return () => { active = false }
  }, [coach.id])

  const [packages, setPackages] = useState(() => buildInitialCoachPackages(coach))
  const [isProductFormOpen, setIsProductFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formCategory, setFormCategory] = useState('workout')
  const [formPrice, setFormPrice] = useState('')
  const [formDiscount, setFormDiscount] = useState('0')
  const [formDiscountActive, setFormDiscountActive] = useState(false)
  const [formProductActive, setFormProductActive] = useState(true)

  const [subscriptions, setSubscriptions] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [historyFilter, setHistoryFilter] = useState('all')
  const [historySearch, setHistorySearch] = useState('')
  const [saving, setSaving] = useState(false)

  const loadSubscriptions = async () => {
    try {
      setLoadingHistory(true)
      const res = await api(`/api/coach/subscriptions?coachId=${encodeURIComponent(coach.id)}`)
      if (res?.subscriptions) setSubscriptions(res.subscriptions)
    } catch {
      setSubscriptions([{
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
      }])
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'history') loadSubscriptions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, coach.id])

  const handleOpenAddProduct = () => {
    setEditingProductId(null); setFormName(''); setFormDescription(''); setFormCategory('workout')
    setFormPrice(''); setFormDiscount('0'); setFormDiscountActive(false); setFormProductActive(true)
    setIsProductFormOpen(true)
  }

  const handleOpenEditProduct = pkg => {
    setEditingProductId(pkg.id); setFormName(pkg.name || ''); setFormDescription(pkg.description || '')
    setFormCategory(pkg.category || 'workout'); setFormPrice(String(pkg.price || ''))
    setFormDiscount(String(pkg.discount || '0')); setFormDiscountActive(Boolean(pkg.discountActive))
    setFormProductActive(pkg.active !== false); setIsProductFormOpen(true)
  }

  const handleSaveProductForm = e => {
    e.preventDefault()
    if (!formName.trim()) { toast?.('لطفاً نام محصول را وارد کنید.'); return }
    const priceNum = Math.max(0, Number(formPrice) || 0)
    const discountNum = Math.max(0, Number(formDiscount) || 0)
    if (editingProductId) {
      setPackages(prev => prev.map(p => (p.id === editingProductId ? { ...p, name: formName.trim(), description: formDescription.trim(), category: formCategory, price: priceNum, discount: discountNum, discountActive: formDiscountActive, active: formProductActive } : p)))
      toast?.('محصول بروزرسانی شد.')
    } else {
      setPackages(prev => [...prev, { id: `pkg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: formName.trim(), description: formDescription.trim(), category: formCategory, price: priceNum, discount: discountNum, discountActive: formDiscountActive, active: formProductActive, period: formCategory === 'private_session' ? 'هر جلسه' : 'ماهانه' }])
      toast?.('محصول جدید اضافه شد.')
    }
    setIsProductFormOpen(false)
  }

  const handleDeleteProduct = (id, productName) => {
    if (!confirm(`آیا از حذف محصول «${productName}» اطمینان دارید؟`)) return
    setPackages(prev => prev.filter(p => p.id !== id))
    toast?.('محصول حذف شد.')
  }

  const handleToggleProductActive = id => setPackages(prev => prev.map(p => (p.id === id ? { ...p, active: !p.active } : p)))

  const handleOpenAddHonor = () => {
    setEditingHonorId(null); setFormHonorTitle(''); setFormHonorIssuer('')
    setFormHonorYear('۱۴۰۳'); setFormHonorType('gold_medal'); setFormHonorRank('مدال طلا')
    setIsHonorFormOpen(true)
  }

  const handleOpenEditHonor = h => {
    setEditingHonorId(h.id); setFormHonorTitle(h.title || ''); setFormHonorIssuer(h.issuer || '')
    setFormHonorYear(h.year || '۱۴۰۳'); setFormHonorType(h.type || 'gold_medal'); setFormHonorRank(h.rank || 'مدال طلا')
    setIsHonorFormOpen(true)
  }

  const handleSaveHonorForm = e => {
    e.preventDefault()
    if (!formHonorTitle.trim()) { toast?.('لطفاً عنوان افتخار یا مدال را وارد کنید.'); return }
    const data = { title: formHonorTitle.trim(), issuer: formHonorIssuer.trim(), year: formHonorYear.trim(), type: formHonorType, rank: formHonorRank.trim() }
    if (editingHonorId) {
      setHonors(prev => prev.map(h => (h.id === editingHonorId ? { ...h, ...data } : h)))
      toast?.('دستاورد بروزرسانی شد.')
    } else {
      setHonors(prev => [...prev, { id: `hnr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...data }])
      toast?.('دستاورد جدید افزوده شد.')
    }
    setIsHonorFormOpen(false)
  }

  const handleDeleteHonor = (id, title) => {
    if (!confirm(`آیا از حذف «${title}» اطمینان دارید؟`)) return
    setHonors(prev => prev.filter(h => h.id !== id))
    toast?.('دستاورد حذف شد.')
  }

  const handleOpenAddCaseStudy = () => {
    setEditingCaseStudyId(null); setFormCsName(''); setFormCsRole(''); setFormCsCategory('چربی‌سوزی و عضله‌سازی')
    setFormCsDurationWeeks('12'); setFormCsStartWeight(''); setFormCsEndWeight(''); setFormCsStartFat('')
    setFormCsEndFat(''); setFormCsBeforePhoto(''); setFormCsAfterPhoto(''); setFormCsStory(''); setFormCsKeyResultsText('')
    setIsCaseStudyFormOpen(true)
  }

  const handleOpenEditCaseStudy = cs => {
    setEditingCaseStudyId(cs.id); setFormCsName(cs.traineeName || ''); setFormCsRole(cs.traineeRole || '')
    setFormCsCategory(cs.category || 'چربی‌سوزی و عضله‌سازی'); setFormCsDurationWeeks(String(cs.durationWeeks || '12'))
    setFormCsStartWeight(cs.startWeight ? String(cs.startWeight) : ''); setFormCsEndWeight(cs.endWeight ? String(cs.endWeight) : '')
    setFormCsStartFat(cs.startFatPct ? String(cs.startFatPct) : ''); setFormCsEndFat(cs.endFatPct ? String(cs.endFatPct) : '')
    setFormCsBeforePhoto(cs.beforePhoto || ''); setFormCsAfterPhoto(cs.afterPhoto || ''); setFormCsStory(cs.story || '')
    setFormCsKeyResultsText(Array.isArray(cs.keyResults) ? cs.keyResults.join('\n') : '')
    setIsCaseStudyFormOpen(true)
  }

  const handleSaveCaseStudyForm = e => {
    e?.preventDefault()
    if (!formCsName.trim()) { toast?.('لطفاً نام یا شناسه شاگرد را وارد کنید.'); return }
    if (!formCsBeforePhoto.trim() || !formCsAfterPhoto.trim()) { toast?.('لطفاً لینک تصاویر قبل و بعد از دوره را وارد نمایید.'); return }
    if (!formCsStory.trim()) { toast?.('لطفاً توضیحی درباره روند تمرین و نحوه تحول شاگرد بنویسید.'); return }
    const keyResults = formCsKeyResultsText.split('\n').map(k => k.trim()).filter(Boolean)
    const weeks = Number(formCsDurationWeeks) || 12
    const studyData = {
      traineeName: formCsName.trim(), traineeRole: formCsRole.trim(), category: formCsCategory.trim(),
      durationWeeks: weeks, durationText: `${toPersianDigits(weeks)} هفته`,
      startWeight: formCsStartWeight ? Number(formCsStartWeight) : null, endWeight: formCsEndWeight ? Number(formCsEndWeight) : null,
      startFatPct: formCsStartFat ? Number(formCsStartFat) : null, endFatPct: formCsEndFat ? Number(formCsEndFat) : null,
      beforePhoto: formCsBeforePhoto.trim(), afterPhoto: formCsAfterPhoto.trim(), story: formCsStory.trim(),
      keyResults: keyResults.length ? keyResults : ['بهبود فرم بدنی و تغییرات مستند'], completedDate: '۱۴۰۴',
    }
    if (editingCaseStudyId) {
      setCaseStudies(prev => prev.map(item => (item.id === editingCaseStudyId ? { ...item, ...studyData } : item)))
      toast?.('کیس‌استادی بروزرسانی شد.')
    } else {
      setCaseStudies(prev => [...prev, { id: `cs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...studyData }])
      toast?.('کیس‌استادی جدید افزوده شد.')
    }
    setIsCaseStudyFormOpen(false)
  }

  const handleDeleteCaseStudy = (id, csName) => {
    if (!confirm(`آیا از حذف کیس‌استادی «${csName}» اطمینان دارید؟`)) return
    setCaseStudies(prev => prev.filter(c => c.id !== id))
    toast?.('کیس‌استادی حذف شد.')
  }

  const handleOpenAddCareer = () => {
    setEditingCareerId(null); setFormClub(''); setFormRole(''); setFormPeriod(''); setFormIsCurrent(false)
    setFormLocation(''); setCareerDescription(''); setFormHighlightsText(''); setIsCareerFormOpen(true)
  }

  const handleOpenEditCareer = item => {
    setEditingCareerId(item.id); setFormClub(item.club || ''); setFormRole(item.role || ''); setFormPeriod(item.period || '')
    setFormIsCurrent(Boolean(item.isCurrent)); setFormLocation(item.location || ''); setCareerDescription(item.description || '')
    setFormHighlightsText(Array.isArray(item.highlights) ? item.highlights.join('\n') : ''); setIsCareerFormOpen(true)
  }

  const handleSaveCareerForm = e => {
    e?.preventDefault()
    if (!formClub.trim()) { toast?.('لطفاً نام باشگاه را وارد کنید.'); return }
    if (!formRole.trim()) { toast?.('لطفاً سمت مربیگری را وارد کنید.'); return }
    const highlights = formHighlightsText.split('\n').map(h => h.trim()).filter(Boolean)
    const data = { club: formClub.trim(), role: formRole.trim(), period: formPeriod.trim(), isCurrent: formIsCurrent, location: formLocation.trim(), description: careerDescription.trim(), highlights }
    if (editingCareerId) {
      setCareerTimeline(prev => prev.map(item => (item.id === editingCareerId ? { ...item, ...data } : (formIsCurrent ? { ...item, isCurrent: false } : item))))
      toast?.('سابقه باشگاهی به‌روزرسانی شد.')
    } else {
      setCareerTimeline(prev => [{ id: `career_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...data }, ...(formIsCurrent ? prev.map(it => ({ ...it, isCurrent: false })) : prev)])
      toast?.('سابقه باشگاهی جدید اضافه شد.')
    }
    setIsCareerFormOpen(false)
  }

  const handleDeleteCareer = (id, clubName) => {
    if (!confirm(`آیا از حذف سابقه «${clubName}» اطمینان دارید؟`)) return
    setCareerTimeline(prev => prev.filter(item => item.id !== id))
    toast?.('سابقه باشگاهی حذف شد.')
  }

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
      const res = await api('/api/coach/profile-request', {
        method: 'POST',
        body: JSON.stringify({ coachId: coach.id, userId: coach.userId, name: name.trim() || coach.name, changes: buildCoachProfileChanges(fields) }),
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

  const filteredSubscriptions = subscriptions.filter(s => {
    if (historyFilter !== 'all' && s.status !== historyFilter) return false
    if (!historySearch.trim()) return true
    const q = historySearch.toLowerCase()
    return s.traineeName?.toLowerCase().includes(q) || s.packageName?.toLowerCase().includes(q) || s.traineePhone?.includes(q)
  })

  return {
    activeTab, setActiveTab, pendingRequest, packages, honors, caseStudies, careerTimeline, saving, handleSaveAll,
    packagesProps: { editingProductId, formCategory, formDescription, formDiscount, formDiscountActive, formName, formPrice, formProductActive, handleDeleteProduct, handleOpenAddProduct, handleOpenEditProduct, handleSaveProductForm, handleToggleProductActive, isProductFormOpen, packages, setFormCategory, setFormDescription, setFormDiscount, setFormDiscountActive, setFormName, setFormPrice, setFormProductActive, setIsProductFormOpen },
    honorsProps: { editingHonorId, formHonorIssuer, formHonorRank, formHonorTitle, formHonorType, formHonorYear, handleDeleteHonor, handleOpenAddHonor, handleOpenEditHonor, handleSaveHonorForm, honors, isHonorFormOpen, setFormHonorIssuer, setFormHonorRank, setFormHonorTitle, setFormHonorType, setFormHonorYear, setIsHonorFormOpen },
    caseStudiesProps: { caseStudies, editingCaseStudyId, formCsAfterPhoto, formCsBeforePhoto, formCsCategory, formCsDurationWeeks, formCsEndFat, formCsEndWeight, formCsKeyResultsText, formCsName, formCsRole, formCsStartFat, formCsStartWeight, formCsStory, handleDeleteCaseStudy, handleOpenAddCaseStudy, handleOpenEditCaseStudy, handleSaveCaseStudyForm, isCaseStudyFormOpen, setFormCsAfterPhoto, setFormCsBeforePhoto, setFormCsCategory, setFormCsDurationWeeks, setFormCsEndFat, setFormCsEndWeight, setFormCsKeyResultsText, setFormCsName, setFormCsRole, setFormCsStartFat, setFormCsStartWeight, setFormCsStory, setIsCaseStudyFormOpen },
    careerProps: { careerTimeline, editingCareerId, formClub, formDescription: careerDescription, formHighlightsText, formIsCurrent, formLocation, formPeriod, formRole, handleDeleteCareer, handleOpenAddCareer, handleOpenEditCareer, handleSaveCareerForm, isCareerFormOpen, setFormClub, setFormDescription: setCareerDescription, setFormHighlightsText, setFormIsCurrent, setFormLocation, setFormPeriod, setFormRole, setIsCareerFormOpen },
    historyProps: { filteredSubscriptions, historyFilter, historySearch, loadSubscriptions, loadingHistory, setHistoryFilter, setHistorySearch },
    profileProps: { aboutStructured, bale, bio, cardPhotoUrl, category, certificatesPreview, certificatesText, classesCount, experienceYears, galleryPreview, galleryText, instagram, location, maxCapacity, name, onlineTrainees, photoUrl, servicesText, setAboutStructured, setBale, setBio, setCardPhotoUrl, setCategory, setCertificatesText, setClassesCount, setExperienceYears, setGalleryText, setInstagram, setLocation, setMaxCapacity, setName, setOnlineTrainees, setPhotoUrl, setServicesText, setShowInDedicatedSheet, setSpecialty, setTelegram, setVirtualUsersCount, setWhatsapp, showInDedicatedSheet, specialty, telegram, toast, virtualUsersCount, whatsapp },
    socialProps: { bale, email, instagram, phone, setBale, setEmail, setInstagram, setPhone, setTelegram, setTiktok, setWhatsapp, telegram, tiktok, whatsapp },
  }
}
