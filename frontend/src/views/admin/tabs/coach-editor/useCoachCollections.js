import { useCallback, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { headlineKeyOf } from './coach-editor-model.js'

const EMPTY = {
  productOpen: false, productId: null,
  pName: '', pDescription: '', pCategory: 'workout', pPrice: '', pDiscount: '0',
  pDiscountActive: false, pActive: true, pPeriod: 'ماهانه', pFeatures: '',

  honorOpen: false, honorId: null,
  hTitle: '', hIssuer: '', hYear: '۱۴۰۴', hType: 'gold_medal', hRank: 'مدال طلا',

  csOpen: false, csId: null,
  csName: '', csRole: '', csCategory: 'چربی‌سوزی و عضله‌سازی', csWeeks: '12',
  csStartWeight: '', csEndWeight: '', csStartFat: '', csEndFat: '',
  csBefore: '', csAfter: '', csStory: '', csResults: '',

  careerOpen: false, careerId: null,
  cClub: '', cRole: '', cPeriod: '', cCurrent: false, cLocation: '', cDescription: '', cHighlights: '',
}

const lines = value => String(value || '').split('\n').map(part => part.trim()).filter(Boolean)
const uid = prefix => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`

// The add/edit forms behind the four collection tabs. The tab bodies themselves are the ones the
// coach's own settings screen uses, so this returns their prop bundles verbatim rather than a
// second set of forms that could drift from the public page's data shape.
export function useCoachCollections({ draft, set, toast }) {
  const [form, setForm] = useState(EMPTY)
  const f = useCallback(key => value => setForm(cur => ({ ...cur, [key]: value })), [])

  const removeWithUndo = (key, id, label) => {
    const list = draft[key]
    const index = list.findIndex(item => item.id === id)
    if (index < 0) return
    const removed = list[index]
    set(key)(list.filter(item => item.id !== id))
    toast(`«${label}» حذف شد.`, {
      action: 'بازگردانی',
      onAction: () => set(key)(current => {
        const next = [...current]
        next.splice(Math.min(index, next.length), 0, removed)
        return next
      }),
    })
  }

  /* ---------------------------------------------------------------- packages -- */
  const openAddProduct = () => setForm(cur => ({
    ...cur, productOpen: true, productId: null,
    pName: '', pDescription: '', pCategory: 'workout', pPrice: '', pDiscount: '0',
    pDiscountActive: false, pActive: true, pPeriod: 'ماهانه', pFeatures: '',
  }))

  const openEditProduct = pkg => setForm(cur => ({
    ...cur, productOpen: true, productId: pkg.id,
    pName: pkg.name || '', pDescription: pkg.description || '', pCategory: pkg.category || 'workout',
    pPrice: String(pkg.price ?? ''), pDiscount: String(pkg.discount ?? '0'),
    pDiscountActive: Boolean(pkg.discountActive), pActive: pkg.active !== false,
    pPeriod: pkg.period || 'ماهانه', pFeatures: (pkg.features || []).join('\n'),
  }))

  const saveProduct = e => {
    e?.preventDefault()
    if (!form.pName.trim()) return toast('نام پکیج را وارد کنید.')
    const row = {
      name: form.pName.trim(),
      description: form.pDescription.trim(),
      category: form.pCategory,
      price: Math.max(0, Number(form.pPrice) || 0),
      discount: Math.max(0, Number(form.pDiscount) || 0),
      discountActive: form.pDiscountActive,
      active: form.pActive,
      period: form.pPeriod.trim() || 'ماهانه',
      features: lines(form.pFeatures),
    }
    if (form.productId) {
      set('packages')(list => list.map(pkg => (pkg.id === form.productId ? { ...pkg, ...row } : pkg)))
      const key = headlineKeyOf({ id: form.productId })
      if (key && row.price > 0) set(key)(row.price)
      toast('پکیج بروزرسانی شد.')
    } else {
      set('packages')(list => [...list, { id: uid('pkg'), ...row }])
      toast('پکیج جدید اضافه شد.')
    }
    f('productOpen')(false)
  }

  const packagesProps = {
    packages: draft.packages,
    isProductFormOpen: form.productOpen,
    editingProductId: form.productId,
    formName: form.pName,
    formDescription: form.pDescription,
    formCategory: form.pCategory,
    formPrice: form.pPrice,
    formDiscount: form.pDiscount,
    formDiscountActive: form.pDiscountActive,
    formProductActive: form.pActive,
    setFormName: f('pName'),
    setFormDescription: f('pDescription'),
    setFormCategory: f('pCategory'),
    setFormPrice: f('pPrice'),
    setFormDiscount: f('pDiscount'),
    setFormDiscountActive: f('pDiscountActive'),
    setFormProductActive: f('pActive'),
    setIsProductFormOpen: f('productOpen'),
    handleOpenAddProduct: openAddProduct,
    handleOpenEditProduct: openEditProduct,
    handleSaveProductForm: saveProduct,
    handleDeleteProduct: (id, name) => removeWithUndo('packages', id, name),
    handleToggleProductActive: id => set('packages')(list => list.map(pkg => (pkg.id === id ? { ...pkg, active: pkg.active === false } : pkg))),
  }

  /* ------------------------------------------------------------------ honors -- */
  const openAddHonor = () => setForm(cur => ({
    ...cur, honorOpen: true, honorId: null,
    hTitle: '', hIssuer: '', hYear: '۱۴۰۴', hType: 'gold_medal', hRank: 'مدال طلا',
  }))

  const openEditHonor = honor => setForm(cur => ({
    ...cur, honorOpen: true, honorId: honor.id,
    hTitle: honor.title || '', hIssuer: honor.issuer || '', hYear: honor.year || '۱۴۰۴',
    hType: honor.type || 'gold_medal', hRank: honor.rank || '',
  }))

  const saveHonor = e => {
    e?.preventDefault()
    if (!form.hTitle.trim()) return toast('عنوان افتخار یا مدال را وارد کنید.')
    const row = {
      title: form.hTitle.trim(),
      issuer: form.hIssuer.trim(),
      year: form.hYear.trim(),
      type: form.hType,
      rank: form.hRank.trim(),
    }
    if (form.honorId) {
      set('honors')(list => list.map(item => (item.id === form.honorId ? { ...item, ...row } : item)))
      toast('افتخار بروزرسانی شد.')
    } else {
      set('honors')(list => [...list, { id: uid('hnr'), ...row }])
      toast('افتخار جدید ثبت شد.')
    }
    f('honorOpen')(false)
  }

  const honorsProps = {
    honors: draft.honors,
    isHonorFormOpen: form.honorOpen,
    editingHonorId: form.honorId,
    formHonorTitle: form.hTitle,
    formHonorIssuer: form.hIssuer,
    formHonorYear: form.hYear,
    formHonorType: form.hType,
    formHonorRank: form.hRank,
    setFormHonorTitle: f('hTitle'),
    setFormHonorIssuer: f('hIssuer'),
    setFormHonorYear: f('hYear'),
    setFormHonorType: f('hType'),
    setFormHonorRank: f('hRank'),
    setIsHonorFormOpen: f('honorOpen'),
    handleOpenAddHonor: openAddHonor,
    handleOpenEditHonor: openEditHonor,
    handleSaveHonorForm: saveHonor,
    handleDeleteHonor: (id, title) => removeWithUndo('honors', id, title),
  }

  /* ------------------------------------------------------------ case studies -- */
  const openAddCaseStudy = () => setForm(cur => ({
    ...cur, csOpen: true, csId: null,
    csName: '', csRole: '', csCategory: 'چربی‌سوزی و عضله‌سازی', csWeeks: '12',
    csStartWeight: '', csEndWeight: '', csStartFat: '', csEndFat: '',
    csBefore: '', csAfter: '', csStory: '', csResults: '',
  }))

  const openEditCaseStudy = cs => setForm(cur => ({
    ...cur, csOpen: true, csId: cs.id,
    csName: cs.traineeName || '', csRole: cs.traineeRole || '',
    csCategory: cs.category || 'چربی‌سوزی و عضله‌سازی', csWeeks: String(cs.durationWeeks || '12'),
    csStartWeight: cs.startWeight ? String(cs.startWeight) : '',
    csEndWeight: cs.endWeight ? String(cs.endWeight) : '',
    csStartFat: cs.startFatPct ? String(cs.startFatPct) : '',
    csEndFat: cs.endFatPct ? String(cs.endFatPct) : '',
    csBefore: cs.beforePhoto || '', csAfter: cs.afterPhoto || '',
    csStory: cs.story || '', csResults: (cs.keyResults || []).join('\n'),
  }))

  const saveCaseStudy = e => {
    e?.preventDefault()
    if (!form.csName.trim()) return toast('نام یا شناسه شاگرد را وارد کنید.')
    if (!form.csBefore.trim() || !form.csAfter.trim()) return toast('عکس قبل و بعد از دوره الزامی است.')
    if (!form.csStory.trim()) return toast('داستان همکاری و روند تحول را بنویسید.')
    const weeks = Number(form.csWeeks) || 12
    const results = lines(form.csResults)
    const row = {
      traineeName: form.csName.trim(),
      traineeRole: form.csRole.trim(),
      category: form.csCategory.trim(),
      durationWeeks: weeks,
      durationText: `${toPersianDigits(weeks)} هفته`,
      startWeight: form.csStartWeight ? Number(form.csStartWeight) : null,
      endWeight: form.csEndWeight ? Number(form.csEndWeight) : null,
      startFatPct: form.csStartFat ? Number(form.csStartFat) : null,
      endFatPct: form.csEndFat ? Number(form.csEndFat) : null,
      beforePhoto: form.csBefore.trim(),
      afterPhoto: form.csAfter.trim(),
      story: form.csStory.trim(),
      keyResults: results.length ? results : ['بهبود فرم بدنی و تغییرات مستند'],
      completedDate: toPersianDigits(new Date().getFullYear() - 621),
    }
    if (form.csId) {
      set('caseStudies')(list => list.map(item => (item.id === form.csId ? { ...item, ...row } : item)))
      toast('نمونه تحول بروزرسانی شد.')
    } else {
      set('caseStudies')(list => [...list, { id: uid('cs'), ...row }])
      toast('نمونه تحول جدید اضافه شد.')
    }
    f('csOpen')(false)
  }

  const caseProps = {
    caseStudies: draft.caseStudies,
    isCaseStudyFormOpen: form.csOpen,
    editingCaseStudyId: form.csId,
    formCsName: form.csName,
    formCsRole: form.csRole,
    formCsCategory: form.csCategory,
    formCsDurationWeeks: form.csWeeks,
    formCsStartWeight: form.csStartWeight,
    formCsEndWeight: form.csEndWeight,
    formCsStartFat: form.csStartFat,
    formCsEndFat: form.csEndFat,
    formCsBeforePhoto: form.csBefore,
    formCsAfterPhoto: form.csAfter,
    formCsStory: form.csStory,
    formCsKeyResultsText: form.csResults,
    setFormCsName: f('csName'),
    setFormCsRole: f('csRole'),
    setFormCsCategory: f('csCategory'),
    setFormCsDurationWeeks: f('csWeeks'),
    setFormCsStartWeight: f('csStartWeight'),
    setFormCsEndWeight: f('csEndWeight'),
    setFormCsStartFat: f('csStartFat'),
    setFormCsEndFat: f('csEndFat'),
    setFormCsBeforePhoto: f('csBefore'),
    setFormCsAfterPhoto: f('csAfter'),
    setFormCsStory: f('csStory'),
    setFormCsKeyResultsText: f('csResults'),
    setIsCaseStudyFormOpen: f('csOpen'),
    handleOpenAddCaseStudy: openAddCaseStudy,
    handleOpenEditCaseStudy: openEditCaseStudy,
    handleSaveCaseStudyForm: saveCaseStudy,
    handleDeleteCaseStudy: (id, name) => removeWithUndo('caseStudies', id, name),
  }

  /* ------------------------------------------------------------------ career -- */
  const openAddCareer = () => setForm(cur => ({
    ...cur, careerOpen: true, careerId: null,
    cClub: '', cRole: '', cPeriod: '', cCurrent: false, cLocation: '', cDescription: '', cHighlights: '',
  }))

  const openEditCareer = item => setForm(cur => ({
    ...cur, careerOpen: true, careerId: item.id,
    cClub: item.club || '', cRole: item.role || '', cPeriod: item.period || '',
    cCurrent: Boolean(item.isCurrent), cLocation: item.location || '',
    cDescription: item.description || '', cHighlights: (item.highlights || []).join('\n'),
  }))

  const saveCareer = e => {
    e?.preventDefault()
    if (!form.cClub.trim()) return toast('نام باشگاه را وارد کنید.')
    if (!form.cRole.trim()) return toast('سمت مربیگری را وارد کنید.')
    const row = {
      club: form.cClub.trim(),
      role: form.cRole.trim(),
      period: form.cPeriod.trim(),
      isCurrent: form.cCurrent,
      location: form.cLocation.trim(),
      description: form.cDescription.trim(),
      highlights: lines(form.cHighlights),
    }
    // Only one tenure can be the current one — the timeline badges it as «اکنون».
    const clearCurrent = list => (form.cCurrent ? list.map(item => ({ ...item, isCurrent: false })) : list)
    if (form.careerId) {
      set('careerTimeline')(list => clearCurrent(list).map(item => (item.id === form.careerId ? { ...item, ...row } : item)))
      toast('سابقه باشگاهی بروزرسانی شد.')
    } else {
      set('careerTimeline')(list => [{ id: uid('career'), ...row }, ...clearCurrent(list)])
      toast('سابقه باشگاهی جدید اضافه شد.')
    }
    f('careerOpen')(false)
  }

  const careerProps = {
    careerTimeline: draft.careerTimeline,
    isCareerFormOpen: form.careerOpen,
    editingCareerId: form.careerId,
    formClub: form.cClub,
    formRole: form.cRole,
    formPeriod: form.cPeriod,
    formIsCurrent: form.cCurrent,
    formLocation: form.cLocation,
    formDescription: form.cDescription,
    formHighlightsText: form.cHighlights,
    setFormClub: f('cClub'),
    setFormRole: f('cRole'),
    setFormPeriod: f('cPeriod'),
    setFormIsCurrent: f('cCurrent'),
    setFormLocation: f('cLocation'),
    setFormDescription: f('cDescription'),
    setFormHighlightsText: f('cHighlights'),
    setIsCareerFormOpen: f('careerOpen'),
    handleOpenAddCareer: openAddCareer,
    handleOpenEditCareer: openEditCareer,
    handleSaveCareerForm: saveCareer,
    handleDeleteCareer: (id, club) => removeWithUndo('careerTimeline', id, club),
  }

  return { packagesProps, honorsProps, caseProps, careerProps }
}