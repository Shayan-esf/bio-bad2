import React, { useState, useEffect, useMemo, useDeferredValue } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import {
  allExercises,
  BODYPARTS,
  CATEGORIES,
  loadServerExercises,
  getServerExercises,
  setServerExercises,
  isCustomEx,
} from '@domains/exercises/lib/exercises.js'
import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { BODYPART_LABELS, CATEGORY_LABELS } from '@data/admin/admin-labels.js'
import { parseCsvExercises } from '@shared/lib/csv.js'
import { CustomSelect } from './AdminExerciseFormBits.jsx'
import { ExerciseFormModal } from './ExerciseFormModal.jsx'
import ExerciseCatalogList from './ExerciseCatalogList.jsx'



const PAGE_CHUNK = 32

export default function AdminExercisesTab() {
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)
  const [adminExercises, setAdminExercises] = useState(() => getServerExercises())
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [sourceFilter, setSourceFilter] = useState('all') // 'all' | 'custom' | 'builtin'
  const [bodyPartFilter, setBodyPartFilter] = useState('all')
  const [equipmentFilter, setEquipmentFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_CHUNK)

  // Form Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEx, setEditingEx] = useState(null)

  // Single fast API call to refresh admin movements
  const fetchExercises = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/exercises')
      if (res?.exercises && Array.isArray(res.exercises)) {
        setAdminExercises(res.exercises)
        setServerExercises(res.exercises)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری حرکات کاتالوگ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExercises()
  }, [])

  // All combined exercises
  const combinedList = useMemo(() => {
    return allExercises(S)
  }, [S, adminExercises])

  const adminIds = useMemo(() => {
    return new Set(adminExercises.map(e => e.id))
  }, [adminExercises])

  // Fast filtered list
  const filteredList = useMemo(() => {
    let list = combinedList

    if (sourceFilter === 'custom') {
      list = list.filter(e => adminIds.has(e.id) || isCustomEx(e))
    } else if (sourceFilter === 'builtin') {
      list = list.filter(e => !adminIds.has(e.id) && !isCustomEx(e))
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
        return n.includes(q) || fa.includes(q) || id.includes(q) || tg.includes(q) || eq.includes(q)
      })
    }

    return list
  }, [combinedList, sourceFilter, bodyPartFilter, equipmentFilter, categoryFilter, deferredSearch, adminIds])

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_CHUNK)
  }, [sourceFilter, bodyPartFilter, equipmentFilter, categoryFilter, deferredSearch])

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingEx(null)
    setModalOpen(true)
  }

  // Open modal for Edit
  const handleOpenEdit = ex => {
    setEditingEx(ex)
    setModalOpen(true)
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

  return (
    <div className="adm-exercises-tab" style={{ direction: 'rtl', paddingBottom: 60 }}>
      {/* 1. Header Banner & Stats */}
      <div
        style={{
          padding: '24px 22px',
          marginBottom: 20,
          borderRadius: 18,
          background: 'linear-gradient(135deg, color-mix(in srgb, var(--acc) 10%, var(--surface)), var(--surface))',
          border: '1px solid color-mix(in srgb, var(--acc) 25%, var(--sep))',
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, var(--acc), #0284c7)',
                color: 'var(--on-acc, #fff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 35%, transparent)',
                flexShrink: 0,
              }}
            >
              <Icon name="barbell" size={26} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: 'var(--label)' }}>
                مدیریت بانک و کاتالوگ حرکات
              </h2>
              <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
                افزودن و اتصال حرکات جدید به کتابخانه مرکزی، تعریف عضلات آناتومیک و مراحل اجرای ورزشی
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <label
              title="واردسازی فایل اکسل یا JSON"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="upload" size={15} />
              <span>ورود فایل (CSV / JSON)</span>
              <input type="file" accept=".csv,.json" onChange={handleImportFile} style={{ display: 'none' }} />
            </label>

            <button
              type="button"
              onClick={handleExportCsv}
              title="خروجی فایل اکسل از حرکات"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="download" size={15} />
              <span>خروجی اکسل</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="خروجی فایل JSON از حرکات"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="download" size={15} />
              <span>خروجی JSON</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 12,
                background: 'var(--acc)',
                color: 'var(--on-acc, #fff)',
                fontWeight: 800,
                fontSize: 13,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                width: 'auto',
                minHeight: 'unset',
                boxShadow: '0 3px 12px color-mix(in srgb, var(--acc) 35%, transparent)',
              }}
            >
              <Icon name="plus" size={17} />
              <span>افزودن حرکت جدید</span>
            </button>

            <button
              type="button"
              onClick={fetchExercises}
              disabled={loading}
              title="بروزرسانی داده‌ها"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                padding: 0,
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label-2)',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="reset" size={16} />
            </button>
          </div>
        </div>

        {/* 4 Polished Metric Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginTop: 22,
          }}
        >
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>کل حرکات کاتالوگ</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--acc)' }}>
              {toPersianDigits(combinedList.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>حرکات ثبت‌شده ادمین</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: '#10b981' }}>
              {toPersianDigits(adminExercises.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>بخش‌های آناتومیک بدن</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--label)' }}>
              {toPersianDigits(BODYPARTS.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>پوشش تجهیزات ورزشی</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--label)' }}>
              {toPersianDigits(ALL_EQUIPMENT.length)}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Filters & Search Bar */}
      <div
        style={{
          padding: '18px 20px',
          marginBottom: 20,
          borderRadius: 16,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Search Row */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <input
                type="text"
                placeholder="جستجو بر اساس نام فارسی، نام انگلیسی (Squat, Press)، عضله هدف یا تجهیزات..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 14px',
                  borderRadius: 12,
                  fontSize: 13,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  outline: 'none',
                  color: 'var(--label)',
                  boxSizing: 'border-box',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--label-3)',
                }}
              >
                <Icon name="magnifier" size={17} />
              </div>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--label-3)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <Icon name="x" size={15} />
                </button>
              )}
            </div>

            {/* Source Segmented Switcher */}
            <div
              style={{
                display: 'inline-flex',
                background: 'var(--surface-2)',
                padding: 4,
                borderRadius: 12,
                border: '1px solid var(--sep)',
                gap: 4,
              }}
            >
              {[
                { id: 'all', label: `همه (${toPersianDigits(combinedList.length)})` },
                { id: 'custom', label: `اختصاصی ادمین (${toPersianDigits(adminExercises.length)})` },
                { id: 'builtin', label: 'پیش‌فرض' },
              ].map(s => {
                const on = sourceFilter === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceFilter(s.id)}
                    style={{
                      padding: '7px 14px',
                      fontSize: 12,
                      fontWeight: on ? 800 : 600,
                      borderRadius: 9,
                      border: 'none',
                      background: on ? 'var(--surface)' : 'transparent',
                      color: on ? 'var(--acc)' : 'var(--label-3)',
                      boxShadow: on ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filter Dropdowns Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={bodyPartFilter}
                onChange={e => setBodyPartFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه بخش‌های بدن' },
                  ...BODYPARTS.map(bp => ({ value: bp, label: BODYPART_LABELS[bp] || t(bp) }))
                ]}
              />
            </div>

            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={equipmentFilter}
                onChange={e => setEquipmentFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه تجهیزات' },
                  ...ALL_EQUIPMENT.slice(0, 30).map(eq => ({ value: eq, label: t(eq) }))
                ]}
              />
            </div>

            <div style={{ minWidth: 160 }}>
              <CustomSelect
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'همه دسته‌بندی‌ها' },
                  ...CATEGORIES.map(cat => ({ value: cat, label: CATEGORY_LABELS[cat] || cat }))
                ]}
              />
            </div>

            {(bodyPartFilter !== 'all' || equipmentFilter !== 'all' || categoryFilter !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setBodyPartFilter('all')
                  setEquipmentFilter('all')
                  setCategoryFilter('all')
                  setSearch('')
                }}
                style={{
                  padding: '7px 12px',
                  fontSize: 11.5,
                  borderRadius: 8,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  color: 'var(--label-2)',
                  cursor: 'pointer',
                }}
              >
                پاکسازی فیلترها
              </button>
            )}

            <div style={{ marginRight: 'auto', fontSize: 12, color: 'var(--label-3)' }}>
              نمایش {toPersianDigits(visibleList.length)} از {toPersianDigits(filteredList.length)} حرکت
            </div>
          </div>
        </div>
      </div>

      {/* 3. Exercises Listing */}
      <ExerciseCatalogList
        filteredList={filteredList}
        visibleList={visibleList}
        adminIds={adminIds}
        handleOpenCreate={handleOpenCreate}
        handleOpenEdit={handleOpenEdit}
        handleDelete={handleDelete}
        visibleCount={visibleCount}
        setVisibleCount={setVisibleCount}
      />

      {/* 4. Complete Modal Form */}
      {modalOpen && (
        <ExerciseFormModal
          existing={editingEx}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false)
            fetchExercises()
          }}
        />
      )}
    </div>
  )
}

/**
 * Complete Exercise Form Modal:
 * Tab 1: Basic Info
 * Tab 2: Anatomy & Muscles
 * Tab 3: Instructions & Coaching
 * Tab 4: Parameters & Media
 */

