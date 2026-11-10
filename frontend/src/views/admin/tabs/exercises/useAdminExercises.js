import { useState, useEffect, useMemo, useDeferredValue, createElement } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import {
  allExercises,
  getServerExercises,
  setServerExercises,
  isCustomEx,
} from '@domains/exercises/lib/exercises.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { parseCsvExercises } from '@shared/lib/csv.js'
import { ExerciseFormModal } from '../ExerciseFormModal.jsx'

export const PAGE_CHUNK = 32

export function useAdminExercises({}) {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const S = useStore(s => s.S)
  const [adminExercises, setAdminExercises] = useState(() => getServerExercises())
  const [coachExercises, setCoachExercises] = useState([])
  const [coachCatalog, setCoachCatalog] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [sourceFilter, setSourceFilter] = useState('all') // 'all' | 'custom' | 'coach' | 'builtin'
  const [coachFilter, setCoachFilter] = useState('all')
  const [bodyPartFilter, setBodyPartFilter] = useState('all')
  const [equipmentFilter, setEquipmentFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_CHUNK)

  // The form opens through the shared sheet container; its own layer used to cover every sheet.
  const openExerciseForm = ex =>
    openSheet(
      close => createElement(ExerciseFormModal, {
        existing: ex,
        onClose: close,
        onSaved: () => {
          close()
          fetchExercises()
        },
      }),
      { kind: 'center' }
    )

  // Single fast API call to refresh admin movements
  const fetchExercises = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/exercises')
      if (res?.exercises && Array.isArray(res.exercises)) {
        setAdminExercises(res.exercises)
        setServerExercises(res.exercises)
      }
      setCoachExercises(Array.isArray(res?.coachExercises) ? res.coachExercises : [])
      setCoachCatalog(Array.isArray(res?.coachCatalog) ? res.coachCatalog : [])
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری حرکات کاتالوگ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExercises()
  }, [])

  // Coach-bank exercises arrive from the server already normalised; the same movement may also be
  // in the admin's own state, so the coach-tagged record wins and the duplicate is dropped.
  const coachIds = useMemo(() => new Set(coachExercises.map(e => e.id)), [coachExercises])
  const combinedList = useMemo(() => {
    const base = allExercises(S)
    return coachExercises.length ? [...coachExercises, ...base.filter(e => !coachIds.has(e.id))] : base
  }, [S, adminExercises, coachExercises, coachIds])

  const adminIds = useMemo(() => {
    return new Set(adminExercises.map(e => e.id))
  }, [adminExercises])

  // Fast filtered list
  const filteredList = useMemo(() => {
    let list = combinedList

    if (sourceFilter === 'coach') {
      list = list.filter(e => e.source === 'coach')
    } else if (sourceFilter === 'custom') {
      list = list.filter(e => e.source !== 'coach' && (adminIds.has(e.id) || isCustomEx(e)))
    } else if (sourceFilter === 'builtin') {
      list = list.filter(e => e.source !== 'coach' && !adminIds.has(e.id) && !isCustomEx(e))
    }

    if (coachFilter !== 'all') {
      list = list.filter(e => e.source === 'coach' && e.coachUid === coachFilter)
    }

    if (bodyPartFilter !== 'all') {
      list = list.filter(e => (e.bp || '').toLowerCase() === bodyPartFilter.toLowerCase())
    }

    if (equipmentFilter !== 'all') {
      list = list.filter(e => (e.eq || '').toLowerCase() === equipmentFilter.toLowerCase())
    }

    if (categoryFilter !== 'all') {
      list = list.filter(e => (e.cat || '').toLowerCase() === categoryFilter.toLowerCase())
    }

    const q = deferredSearch.trim().toLowerCase()
    if (q) {
      list = list.filter(e => {
        const n = (e.n || '').toLowerCase()
        const fa = (e.nameFa || e.fa || '').toLowerCase()
        const id = (e.id || '').toLowerCase()
        const tg = (e.tg || '').toLowerCase()
        const eq = (e.eq || '').toLowerCase()
        const coach = (e.coachName || '').toLowerCase()
        return n.includes(q) || fa.includes(q) || id.includes(q) || tg.includes(q) || eq.includes(q) || coach.includes(q)
      })
    }

    return list
  }, [combinedList, sourceFilter, coachFilter, bodyPartFilter, equipmentFilter, categoryFilter, deferredSearch, adminIds])

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_CHUNK)
  }, [sourceFilter, coachFilter, bodyPartFilter, equipmentFilter, categoryFilter, deferredSearch])

  // Picking a coach narrows the list to coach records, which is the only place coachName applies.
  const handleCoachFilter = value => {
    setCoachFilter(value)
    if (value !== 'all') setSourceFilter('coach')
  }

  // Leaving the coach segment drops the coach filter too, so the segment label and the list agree.
  const handleSourceFilter = value => {
    setSourceFilter(value)
    if (value !== 'coach') setCoachFilter('all')
  }

  // Open modal for Create
  const handleOpenCreate = () => {
    openExerciseForm(null)
  }

  // Open modal for Edit
  const handleOpenEdit = ex => {
    openExerciseForm(ex)
  }

  // Delete exercise
  const handleDelete = ex => {
    confirmSheet({
      title: `حذف حرکت «${ex.nameFa || ex.n}»؟`,
      message: 'این حرکت از بانک کاتالوگ سرور حذف خواهد شد و دیگر در کتابخانه و جستجوها نمایش داده نمی‌شود.',
      confirmText: 'حذف قطعی حرکت',
      danger: true,
      onConfirm: async () => {
        try {
          await api('/api/admin/exercises/delete', {
            method: 'POST',
            body: JSON.stringify({ id: ex.id }),
          })
          toast('حرکت با موفقیت از کاتالوگ حذف شد')
          fetchExercises()
        } catch (err) {
          toast(err.message || 'خطا در حذف حرکت')
        }
      },
    })
  }

  // A coach record is read-only here; copying it into the central catalogue is the one write this
  // screen offers, and it leaves the coach's own bank untouched.
  const handleCopyCoachExercise = ex => {
    if (!ex.bp || !ex.eq) {
      toast('این حرکت بخش بدن یا تجهیزات ندارد؛ ابتدا در پنل مربی کامل شود')
      return
    }
    confirmSheet({
      title: `افزودن «${ex.nameFa || ex.n}» به کتابخانه مرکزی؟`,
      message: 'یک کپی از حرکت اختصاصی این مربی در کاتالوگ مرکزی ساخته می‌شود؛ نسخه اصلی در بانک مربی دست‌نخورده می‌ماند.',
      confirmText: 'افزودن کپی به کتابخانه',
      onConfirm: async () => {
        try {
          setLoading(true)
          await api('/api/admin/exercises', {
            method: 'POST',
            body: JSON.stringify({
              n: ex.n || ex.nameFa,
              nameFa: ex.nameFa,
              bp: ex.bp,
              eq: ex.eq,
              cat: ex.cat || 'strength',
              tg: ex.tg,
              primaries: ex.primaries,
              secondaries: ex.secondaries,
              difficulty: ex.difficulty,
              desc: ex.desc,
              instructions: ex.instructions,
              tempo: ex.tempo,
              rest: ex.rest,
              img: ex.img,
              gif: ex.gif,
            }),
          })
          toast('حرکت به کتابخانه مرکزی افزوده شد')
          await fetchExercises()
        } catch (err) {
          toast(err.message || 'خطا در افزودن حرکت به کتابخانه')
        } finally {
          setLoading(false)
        }
      },
    })
  }

  const visibleList = useMemo(() => {
    return filteredList.slice(0, visibleCount)
  }, [filteredList, visibleCount])

  const handleExportJson = () => {
    const listToExport = adminExercises.length ? adminExercises : allCombinedExercises.filter(e => e.custom)
    const blob = new Blob([JSON.stringify(listToExport, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `biopod-exercises-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('خروجی JSON حرکات با موفقیت دانلود شد')
  }

  const handleExportCsv = () => {
    const listToExport = adminExercises.length ? adminExercises : allCombinedExercises.filter(e => e.custom)
    const headers = ['id', 'name', 'nameFa', 'bodyPart', 'equipment', 'category', 'difficulty', 'tempo', 'rest', 'instructions', 'image', 'video']
    const rows = listToExport.map(e => [
      `"${(e.id || '').replace(/"/g, '""')}"`,
      `"${(e.n || '').replace(/"/g, '""')}"`,
      `"${(e.nameFa || e.fa || '').replace(/"/g, '""')}"`,
      `"${(e.bp || '').replace(/"/g, '""')}"`,
      `"${(e.eq || '').replace(/"/g, '""')}"`,
      `"${(e.cat || '').replace(/"/g, '""')}"`,
      `"${(e.difficulty || '').replace(/"/g, '""')}"`,
      `"${(e.tempo || '').replace(/"/g, '""')}"`,
      e.rest || 60,
      `"${(Array.isArray(e.instructions) ? e.instructions.join('; ') : '').replace(/"/g, '""')}"`,
      `"${(e.img || '').replace(/"/g, '""')}"`,
      `"${(e.gif || '').replace(/"/g, '""')}"`,
    ])
    const csvContent = '﻿' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `biopod-exercises-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast('خروجی CSV (اکسل) حرکات با موفقیت دانلود شد')
  }

  const handleImportFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setLoading(true)
      const textContent = await file.text()
      let parsed = []
      if (file.name.endsWith('.json')) {
        const parsedJson = JSON.parse(textContent)
        parsed = Array.isArray(parsedJson) ? parsedJson : (Array.isArray(parsedJson.exercises) ? parsedJson.exercises : [])
      } else {
        parsed = parseCsvExercises(textContent)
      }
      if (!parsed.length) {
        toast('هیچ حرکتی در فایل یافت نشد یا فرمت نامعتبر است')
        return
      }
      confirmSheet({
        title: `وارد کردن ${toPersianDigits(parsed.length)} حرکت؟`,
        message: 'حرکات موجود در این فایل به بانک کاتالوگ سرور اضافه و حرکات تکراری بروز خواهند شد.',
        confirmText: 'تأیید و واردسازی',
        onConfirm: async () => {
          try {
            setLoading(true)
            const res = await api('/api/admin/exercises/bulk', {
              method: 'POST',
              body: JSON.stringify({ exercises: parsed }),
            })
            toast(`واردسازی انجام شد: ${toPersianDigits(res.imported)} حرکت جدید، ${toPersianDigits(res.updated)} حرکت بروز شد`)
            await fetchExercises()
          } catch (err) {
            toast(err.message || 'خطا در ثبت دسته‌ای حرکات')
          } finally {
            setLoading(false)
          }
        }
      })
    } catch (err) {
      toast(err.message || 'خطا در خواندن فایل ورودی')
    } finally {
      setLoading(false)
      e.target.value = ''
    }
  }

  return {
    toast, S, adminExercises, coachExercises, coachCatalog, loading, search, setSearch,
    sourceFilter, setSourceFilter: handleSourceFilter, coachFilter, setCoachFilter: handleCoachFilter,
    bodyPartFilter, setBodyPartFilter,
    equipmentFilter, setEquipmentFilter, categoryFilter, setCategoryFilter,
    openExerciseForm, fetchExercises,
    combinedList, adminIds, filteredList, visibleList, visibleCount, setVisibleCount,
    handleOpenCreate, handleOpenEdit, handleDelete, handleCopyCoachExercise,
    handleExportJson, handleExportCsv, handleImportFile
  }
}