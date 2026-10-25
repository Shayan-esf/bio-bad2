import React, { useState, useEffect, useMemo, useDeferredValue, useRef } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { useStore } from '../../../store/core/useStore.js'
import { api } from '../../../lib/api/api.js'
import { confirmSheet, exerciseDetailSheet } from '../../../sheets.jsx'
import {
  allExercises,
  BODYPARTS,
  CATEGORIES,
  loadServerExercises,
  getServerExercises,
  setServerExercises,
  isCustomEx,
  isVideoSrc,
} from '../../../lib/exercise/exercises.js'
import { ALL_EQUIPMENT } from '../../../lib/exercise/equipment.js'
import { MUSCLES, MUSCLE_NAME } from '../../../lib/exercise/muscles.js'
import { t } from '../../../lib/i18n/i18n.js'
import { exerciseNameFor } from '../../../lib/i18n/i18n-core.js'

const DIFFICULTY_MAP = {
  beginner: { label: 'مبتدی', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)' },
  intermediate: { label: 'متوسط', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)', border: 'rgba(2, 132, 199, 0.3)' },
  advanced: { label: 'پیشرفته', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)' },
}

const CATEGORY_LABELS = {
  strength: 'قدرتی / هایپرتروفی',
  calisthenics: 'کالیستنیکس / وزن بدن',
  olympic: 'وزنه‌برداری المپیک',
  plyometrics: 'پلیومتریک / انفجاری',
  isometric: 'ایزومتریک / ایستا',
  cardio: 'کاردیو و هوازی',
  stretching: 'کشش عضلانی',
  mobility: 'موبیلیتی و تحرک‌پذیری',
  yoga: 'یوگا',
  pilates: 'پیلاتس',
  combat: 'رزمی / فانکشنال',
  rehab: 'اصلاحی و توانبخشی',
}

const BODYPART_LABELS = {
  chest: 'سینه',
  back: 'پشت و زیربغل',
  'upper legs': 'چهارسر و ران',
  'lower legs': 'ساق پا',
  'upper arms': 'بازو (جلوبازو و پشت‌بازو)',
  'lower arms': 'ساعد',
  shoulders: 'سرشانه و دلتوئید',
  waist: 'شکم و میانتنه',
  neck: 'گردن',
  cardio: 'هوازی و سیستم قلبی',
  'full body': 'کل بدن',
}

const fileToBase64 = file => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

function parseCsvExercises(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim())
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase())
  const results = []
  for (let i = 1; i < lines.length; i++) {
    const row = []
    let inQuotes = false
    let current = ''
    for (const char of lines[i]) {
      if (char === '"') inQuotes = !inQuotes
      else if (char === ',' && !inQuotes) {
        row.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    row.push(current.trim())
    const item = {}
    headers.forEach((h, idx) => {
      let val = row[idx] || ''
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1).replace(/""/g, '"')
      item[h] = val
    })
    if (item.name || item.n) {
      results.push({
        n: item.name || item.n,
        nameFa: item.namefa || item.fa || '',
        bp: item.bodypart || item.bp || 'chest',
        eq: item.equipment || item.eq || 'bodyweight',
        cat: item.category || item.cat || 'strength',
        difficulty: item.difficulty || 'intermediate',
        desc: item.desc || item.description || '',
        instructions: item.instructions ? item.instructions.split(';').map(s => s.trim()).filter(Boolean) : [],
        tempo: item.tempo || '',
        rest: Number(item.rest) || 60,
        img: item.img || item.image || '',
        gif: item.gif || item.video || '',
      })
    }
  }
  return results
}

function CustomSelect({ value, onChange, options = [], style, selectStyle, ...props }) {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <select
        value={value}
        onChange={onChange}
        style={{
          width: '100%',
          padding: '10px 14px 10px 36px',
          borderRadius: 12,
          background: 'var(--surface-2, var(--surface))',
          border: '1.5px solid var(--sep)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--label)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          transition: 'border-color 0.15s ease, background-color 0.15s ease',
          ...selectStyle,
        }}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: 'var(--surface)', color: 'var(--label)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 12,
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="chevronDown" size={13} />
      </div>
    </div>
  )
}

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
      {filteredList.length === 0 ? (
        <div
          style={{
            padding: 50,
            textAlign: 'center',
            borderRadius: 16,
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ color: 'var(--label-3)', marginBottom: 14 }}>حرکتی مطابق با فیلترهای جستجو یافت نشد.</div>
          <button
            type="button"
            onClick={handleOpenCreate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 20px',
              borderRadius: 10,
              background: 'var(--acc)',
              color: 'var(--on-acc, #fff)',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            افزودن اولین حرکت جدید
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
            {visibleList.map(ex => {
              const isAdminEx = adminIds.has(ex.id) || isCustomEx(ex)
              const faName = ex.nameFa || ex.fa || exerciseNameFor(ex, false)
              const diffInfo = DIFFICULTY_MAP[ex.difficulty] || DIFFICULTY_MAP.intermediate

              return (
                <div
                  key={ex.id}
                  style={{
                    padding: 16,
                    borderRadius: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    border: '1px solid',
                    borderColor: isAdminEx ? '#10b981' : 'var(--sep)',
                    background: 'var(--surface)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                  }}
                >
                  {/* Top Row: Thumbnail + Names */}
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {ex.img ? (
                        <img
                          src={ex.img.startsWith('http') || ex.img.startsWith('/') ? ex.img : `exercise-media/still/${ex.img}`}
                          alt={ex.n}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => {
                            e.target.style.display = 'none'
                          }}
                        />
                      ) : (
                        <Icon name="barbell" size={24} style={{ color: 'var(--label-3)' }} />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--label)', wordBreak: 'break-word' }}>
                          {faName}
                        </div>
                        {isAdminEx && (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 6px',
                              borderRadius: 6,
                              background: 'rgba(16, 185, 129, 0.12)',
                              color: '#10b981',
                              fontWeight: 800,
                            }}
                          >
                            اختصاصی ادمین
                          </span>
                        )}
                      </div>

                      <div
                        dir="ltr"
                        style={{
                          fontSize: 12,
                          color: 'var(--label-3)',
                          textAlign: 'right',
                          marginTop: 3,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ex.n}
                      </div>

                      <div style={{ fontSize: 11, color: 'var(--label-2)', marginTop: 4, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span>{BODYPART_LABELS[ex.bp] || t(ex.bp)}</span>
                        <span>•</span>
                        <span>{t(ex.eq)}</span>
                        {ex.tg && (
                          <>
                            <span>•</span>
                            <span style={{ color: 'var(--acc)' }}>هدف: {t(MUSCLE_NAME[ex.tg] || ex.tg)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tags Row */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: diffInfo.bg,
                        color: diffInfo.color,
                        border: `1px solid ${diffInfo.border}`,
                        fontWeight: 700,
                      }}
                    >
                      {diffInfo.label}
                    </span>

                    {ex.cat && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'var(--surface-2)',
                          color: 'var(--label-2)',
                          border: '1px solid var(--sep)',
                        }}
                      >
                        {CATEGORY_LABELS[ex.cat] || ex.cat}
                      </span>
                    )}

                    {ex.instructions?.length > 0 && (
                      <span style={{ fontSize: 10.5, color: 'var(--label-3)', marginRight: 'auto' }}>
                        {toPersianDigits(ex.instructions.length)} گام اجرا
                      </span>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 4,
                      paddingTop: 10,
                      borderTop: '1px solid var(--sep)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => exerciseDetailSheet(ex)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        color: 'var(--label)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Icon name="eye" size={14} />
                      <span>پیش‌نمایش جزئیات</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(ex)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 5,
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        color: 'var(--label)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Icon name="pencil" size={14} />
                      <span>{isAdminEx ? 'ویرایش' : 'شبیه‌سازی'}</span>
                    </button>

                    {isAdminEx && (
                      <button
                        type="button"
                        onClick={() => handleDelete(ex)}
                        title="حذف حرکت از سرور"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          color: 'var(--red)',
                          cursor: 'pointer',
                        }}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Load More Button */}
          {visibleCount < filteredList.length && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button
                type="button"
                onClick={() => setVisibleCount(c => c + PAGE_CHUNK)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 28px',
                  borderRadius: 12,
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  color: 'var(--label)',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                }}
              >
                <span>نمایش حرکات بیشتر</span>
                <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                  ({toPersianDigits(filteredList.length - visibleCount)} حرکت باقی‌مانده)
                </span>
              </button>
            </div>
          )}
        </>
      )}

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
function ExerciseFormModal({ existing, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [activeTab, setActiveTab] = useState('basic')
  const [saving, setSaving] = useState(false)

  // Fields: Basic
  const [n, setN] = useState(existing?.n || '')
  const [nameFa, setNameFa] = useState(existing?.nameFa || existing?.fa || '')
  const [id, setId] = useState(existing?.id || '')
  const [bp, setBp] = useState(existing?.bp || 'chest')
  const [eq, setEq] = useState(existing?.eq || 'barbell')
  const [cat, setCat] = useState(existing?.cat || 'strength')
  const [difficulty, setDifficulty] = useState(existing?.difficulty || 'intermediate')

  // Fields: Anatomy
  const [tg, setTg] = useState(existing?.tg || 'chest')
  const [primaries, setPrimaries] = useState(() => {
    if (Array.isArray(existing?.primaries) && existing.primaries.length) return [...existing.primaries]
    return existing?.tg ? [existing.tg] : ['chest']
  })
  const [secondaries, setSecondaries] = useState(() => {
    if (Array.isArray(existing?.secondaries) && existing.secondaries.length) return [...existing.secondaries]
    if (Array.isArray(existing?.sm) && existing.sm.length) return [...existing.sm]
    return []
  })

  // Fields: Instructions
  const [desc, setDesc] = useState(existing?.desc || existing?.description || '')
  const [instructions, setInstructions] = useState(() => {
    if (Array.isArray(existing?.instructions) && existing.instructions.length) return [...existing.instructions]
    if (Array.isArray(existing?.st) && existing.st.length) return [...existing.st]
    return ['']
  })
  const [cues, setCues] = useState(() => {
    if (Array.isArray(existing?.cues)) return existing.cues.join('\n')
    return existing?.cues || ''
  })
  const [mistakes, setMistakes] = useState(() => {
    if (Array.isArray(existing?.mistakes)) return existing.mistakes.join('\n')
    return existing?.mistakes || ''
  })

  // Fields: Parameters & Media
  const [tempo, setTempo] = useState(existing?.tempo || '')
  const [rest, setRest] = useState(existing?.rest || 60)
  const [dbLoad, setDbLoad] = useState(existing?.dbLoad || '')
  const [img, setImg] = useState(existing?.img || '')
  const [gif, setGif] = useState(existing?.gif || '')
  const [url, setUrl] = useState(existing?.url || '')
  const [uploadingImg, setUploadingImg] = useState(false)
  const [uploadingVid, setUploadingVid] = useState(false)
  const imgFileRef = useRef(null)
  const vidFileRef = useRef(null)

  const handleUploadImageFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingImg(true)
      const dataUri = await fileToBase64(file)
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({ name: (n || 'exercise_img').trim(), data: dataUri }),
      })
      if (res?.url) {
        setImg(res.url)
        toast('تصویر با موفقیت روی سرور ذخیره شد')
      }
    } catch (err) {
      toast(err.message || 'خطا در آپلود تصویر')
    } finally {
      setUploadingImg(false)
      e.target.value = ''
    }
  }

  const handleUploadVideoFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 50 * 1024 * 1024) {
      toast('حجم فایل نباید بیش از ۵۰ مگابایت باشد')
      return
    }
    try {
      setUploadingVid(true)
      const dataUri = await fileToBase64(file)
      const res = await api('/api/admin/media/upload', {
        method: 'POST',
        body: JSON.stringify({ name: (n || 'exercise_vid').trim(), data: dataUri }),
      })
      if (res?.url) {
        setGif(res.url)
        toast('ویدیو / گیف با موفقیت روی سرور ذخیره شد')
      }
    } catch (err) {
      toast(err.message || 'خطا در آپلود ویدیو')
    } finally {
      setUploadingVid(false)
      e.target.value = ''
    }
  }

  // Auto-generate ID if empty when English name changes
  useEffect(() => {
    if (!existing?.id && n.trim()) {
      const slug = n.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32)
      setId(`ex_${slug}`)
    }
  }, [n, existing])

  // Step instruction helpers
  const handleAddStep = () => {
    setInstructions(prev => [...prev, ''])
  }
  const handleRemoveStep = idx => {
    setInstructions(prev => prev.filter((_, i) => i !== idx))
  }
  const handleStepChange = (idx, val) => {
    setInstructions(prev => {
      const copy = [...prev]
      copy[idx] = val
      return copy
    })
  }

  // Toggle muscle selection
  const togglePrimary = m => {
    setPrimaries(prev => (prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]))
  }
  const toggleSecondary = m => {
    setSecondaries(prev => (prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]))
  }

  // Submit Handler
  const handleSubmit = async e => {
    e.preventDefault()
    const cleanN = n.trim()
    const cleanFa = nameFa.trim()

    if (!cleanFa) {
      toast('لطفاً نام فارسی حرکت را وارد کنید')
      setActiveTab('basic')
      return
    }
    if (!cleanN) {
      toast('لطفاً نام انگلیسی حرکت را وارد کنید')
      setActiveTab('basic')
      return
    }
    if (!bp) {
      toast('لطفاً بخش اصلی بدن را انتخاب کنید')
      setActiveTab('basic')
      return
    }
    if (!eq) {
      toast('لطفاً تجهیزات حرکت را انتخاب کنید')
      setActiveTab('basic')
      return
    }

    const payload = {
      id: id.trim() || undefined,
      n: cleanN,
      nameFa: cleanFa,
      fa: cleanFa,
      bp,
      eq,
      cat,
      difficulty,
      tg: tg || primaries[0] || bp,
      primaries: primaries.length ? primaries : [tg || bp],
      secondaries,
      sm: secondaries,
      desc: desc.trim(),
      instructions: instructions.map(s => s.trim()).filter(Boolean),
      cues: cues.split('\n').map(s => s.trim()).filter(Boolean),
      mistakes: mistakes.split('\n').map(s => s.trim()).filter(Boolean),
      tempo: tempo.trim(),
      rest: Number(rest) || 60,
      dbLoad,
      img: img.trim(),
      gif: gif.trim(),
      url: url.trim(),
    }

    try {
      setSaving(true)
      const res = await api('/api/admin/exercises', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      if (res?.ok) {
        toast(`حرکت «${cleanFa}» با موفقیت ذخیره شد`)
        onSaved && onSaved(res.exercise)
      } else {
        throw new Error(res?.error || 'خطا در ذخیره حرکت')
      }
    } catch (err) {
      toast(err.message || 'خطا در اتصال به سرور')
    } finally {
      setSaving(false)
    }
  }

  const handleNextTab = () => {
    if (activeTab === 'basic') setActiveTab('anatomy')
    else if (activeTab === 'anatomy') setActiveTab('instructions')
    else if (activeTab === 'instructions') setActiveTab('media')
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        direction: 'rtl',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: 20,
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: 'linear-gradient(135deg, var(--acc), #0284c7)',
                color: 'var(--on-acc, #fff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="barbell" size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--label)' }}>
                {existing ? (
                  <span>
                    ویرایش حرکت: <span dir="ltr" style={{ display: 'inline-block' }}>{existing.nameFa || existing.n}</span>
                  </span>
                ) : (
                  'افزودن حرکت جدید به بانک و کاتالوگ'
                )}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2 }}>
                تکمیل تمامی فیلدهای تخصصی، آناتومی و محتوای صفحه جزئیات حرکت
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              color: 'var(--label-2)',
              cursor: 'pointer',
            }}
          >
            <Icon name="x" size={17} />
          </button>
        </div>

        {/* Tab Navigation (Segmented Control) */}
        <div
          style={{
            display: 'flex',
            background: 'var(--surface-2)',
            padding: '6px 8px',
            margin: '14px 20px 0',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            gap: 6,
          }}
        >
          {[
            { id: 'basic', label: '۱. اطلاعات پایه', icon: 'note' },
            { id: 'anatomy', label: '۲. عضلات و آناتومی', icon: 'figureStrength' },
            { id: 'instructions', label: '۳. مراحل و راهنما', icon: 'list' },
            { id: 'media', label: '۴. رسانه و پارامترها', icon: 'play' },
          ].map(tab => {
            const on = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '9px 12px',
                  fontSize: 12.5,
                  fontWeight: on ? 800 : 600,
                  color: on ? 'var(--acc)' : 'var(--label-3)',
                  background: on ? 'var(--surface)' : 'transparent',
                  borderRadius: 9,
                  border: on ? '1px solid var(--sep)' : '1px solid transparent',
                  boxShadow: on ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon name={tab.icon} size={15} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Modal Scrollable Body */}
        <form onSubmit={handleSubmit} style={{ overflowY: 'auto', flex: 1, padding: '20px' }}>
          {/* TAB 1: BASIC INFO */}
          {activeTab === 'basic' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Row 1: Persian Name (right) & English Name (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">نام فارسی حرکت *</label>
                  <input
                    type="text"
                    placeholder="مثال: پرس بالا سینه دمبل موازی"
                    value={nameFa}
                    onChange={e => setNameFa(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label className="adm-field-label">نام انگلیسی حرکت (Canonical Name) *</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="e.g. Incline Neutral Dumbbell Press"
                    value={n}
                    onChange={e => setN(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* Row 2: Body Part (right) & Equipment (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">بخش اصلی بدن (Body Part) *</label>
                  <CustomSelect
                    value={bp}
                    onChange={e => setBp(e.target.value)}
                    options={BODYPARTS.map(part => ({
                      value: part,
                      label: `${BODYPART_LABELS[part] || t(part)} (${part})`,
                    }))}
                  />
                </div>

                <div>
                  <label className="adm-field-label">تجهیزات ورزشی مورد نیاز (Equipment) *</label>
                  <CustomSelect
                    value={eq}
                    onChange={e => setEq(e.target.value)}
                    options={ALL_EQUIPMENT.map(equip => ({
                      value: equip,
                      label: `${t(equip)} (${equip})`,
                    }))}
                  />
                </div>
              </div>

              {/* Row 3: Category (right) & ID (left) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">دسته‌بندی ورزشی (Category)</label>
                  <CustomSelect
                    value={cat}
                    onChange={e => setCat(e.target.value)}
                    options={CATEGORIES.map(c => ({
                      value: c,
                      label: CATEGORY_LABELS[c] || c,
                    }))}
                  />
                </div>

                <div>
                  <label className="adm-field-label">شناسه یکتا (ID)</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="e.g. ex_incline_neutral_db_press"
                    value={id}
                    onChange={e => setId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 4 }}>
                    شناسه منحصر به فرد در سیستم و برنامه تمرینی کاربران
                  </div>
                </div>
              </div>

              {/* Difficulty selector (Clean Pills) */}
              <div>
                <label className="adm-field-label">سطح دشواری (Difficulty)</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {Object.entries(DIFFICULTY_MAP).map(([key, val]) => {
                    const isSelected = difficulty === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDifficulty(key)}
                        style={{
                          padding: '8px 20px',
                          borderRadius: 10,
                          fontSize: 12.5,
                          fontWeight: isSelected ? 800 : 600,
                          background: isSelected ? val.bg : 'var(--surface)',
                          color: isSelected ? val.color : 'var(--label-3)',
                          border: `1.5px solid ${isSelected ? val.color : 'var(--sep)'}`,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {val.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANATOMY & MUSCLES */}
          {activeTab === 'anatomy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="adm-field-label">عضله هدف اصلی (Primary Target Muscle) *</label>
                <CustomSelect
                  value={tg}
                  onChange={e => {
                    const val = e.target.value
                    setTg(val)
                    if (!primaries.includes(val)) {
                      setPrimaries(prev => [val, ...prev.filter(x => x !== val)])
                    }
                  }}
                  options={MUSCLES.map(m => ({
                    value: m,
                    label: `${t(MUSCLE_NAME[m] || m)} (${MUSCLE_NAME[m] || m})`,
                  }))}
                />
                <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
                  عضله‌ای که بیشترین لود مکانیکی را تحمل می‌کند و در ردیف اول نمایش داده می‌شود.
                </div>
              </div>

              <div>
                <label className="adm-field-label">
                  عضلات اصلی درگیر (Primaries) - با شدت بالا روی نقشه بدن (قرمز)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {MUSCLES.map(m => {
                    const isSelected = primaries.includes(m)
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => togglePrimary(m)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 11.5,
                          fontWeight: isSelected ? 800 : 500,
                          background: isSelected ? 'rgba(239, 68, 68, 0.12)' : 'var(--surface-2)',
                          borderColor: isSelected ? 'var(--red)' : 'var(--sep)',
                          border: `1px solid ${isSelected ? 'var(--red)' : 'var(--sep)'}`,
                          color: isSelected ? 'var(--red)' : 'var(--label-2)',
                          cursor: 'pointer',
                        }}
                      >
                        {isSelected && '✓ '}
                        {t(MUSCLE_NAME[m] || m)}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="adm-field-label">
                  عضلات کمکی و ثانویه (Secondaries) - با شدت ملایم روی نقشه بدن (زرد)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {MUSCLES.map(m => {
                    const isSelected = secondaries.includes(m)
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleSecondary(m)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 11.5,
                          fontWeight: isSelected ? 800 : 500,
                          background: isSelected ? 'rgba(245, 158, 11, 0.12)' : 'var(--surface-2)',
                          border: `1px solid ${isSelected ? 'var(--yellow)' : 'var(--sep)'}`,
                          color: isSelected ? 'var(--yellow)' : 'var(--label-2)',
                          cursor: 'pointer',
                        }}
                      >
                        {isSelected && '✓ '}
                        {t(MUSCLE_NAME[m] || m)}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: INSTRUCTIONS & COACHING */}
          {activeTab === 'instructions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="adm-field-label">معرفی و خلاصه حرکت (Overview & Biomechanics)</label>
                <textarea
                  rows={3}
                  placeholder="توضیح کوتاه در مورد مزایای حرکت، تمرکز بیومکانیکی و چرایی اجرای آن..."
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 13,
                    color: 'var(--label)',
                    outline: 'none',
                    lineHeight: 1.6,
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0 }}>
                    مراحل اجرای گام‌به‌گام (How-to Instructions)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddStep}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11.5,
                      padding: '5px 10px',
                      borderRadius: 8,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      color: 'var(--acc)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Icon name="plus" size={13} />
                    <span>افزودن گام</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {instructions.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: 'var(--surface-2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          flexShrink: 0,
                          color: 'var(--acc)',
                        }}
                      >
                        {toPersianDigits(idx + 1)}
                      </div>
                      <input
                        type="text"
                        placeholder={`گام ${idx + 1}: نحوه استقرار، فاز منفی یا دامنه حرکت...`}
                        value={step}
                        onChange={e => handleStepChange(idx, e.target.value)}
                        style={{
                          flex: 1,
                          padding: '9px 12px',
                          borderRadius: 9,
                          background: 'var(--surface)',
                          border: '1.5px solid var(--sep)',
                          fontSize: 12.5,
                          color: 'var(--label)',
                          outline: 'none',
                        }}
                      />
                      {instructions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(idx)}
                          style={{
                            padding: 6,
                            color: 'var(--red)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">نکات کلیدی اجرا (Form Cues) - هر خط یک نکته</label>
                  <textarea
                    rows={3}
                    placeholder="مثال:&#10;آرنج‌ها را در زاویه ۴۵ درجه نگه دارید&#10;در انتهای فاز مثبت قفل مفصل نکنید"
                    value={cues}
                    onChange={e => setCues(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                      lineHeight: 1.5,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label className="adm-field-label">اشتباهات رایج (Common Mistakes) - هر خط یک خطا</label>
                  <textarea
                    rows={3}
                    placeholder="مثال:&#10;پرتاب کمر به جلو در انتهای حرکت&#10;بالا انداختن سرشانه در شروع لیفت"
                    value={mistakes}
                    onChange={e => setMistakes(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 12,
                      color: 'var(--label)',
                      outline: 'none',
                      lineHeight: 1.5,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PARAMETERS & MEDIA */}
          {activeTab === 'media' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                <div>
                  <label className="adm-field-label">ریتم و تمپو (Tempo)</label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="3-0-1-0"
                    value={tempo}
                    onChange={e => setTempo(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label className="adm-field-label">استراحت پیش‌فرض (ثانیه)</label>
                  <input
                    type="number"
                    dir="ltr"
                    placeholder="60"
                    value={rest}
                    onChange={e => setRest(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--surface)',
                      border: '1.5px solid var(--sep)',
                      fontSize: 13,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label className="adm-field-label">معنای وزنه (Weight Meaning)</label>
                  <CustomSelect
                    value={dbLoad}
                    onChange={e => setDbLoad(e.target.value)}
                    options={[
                      { value: '', label: 'پیش‌فرض سیستم (استاندارد کاتالوگ)' },
                      { value: 'pair', label: 'دو دمبل (مجموع هر دو دست)' },
                      { value: 'single', label: 'تک دمبل (وزن یک دمبل)' },
                      { value: 'bar', label: 'هالتر و صفحات' },
                      { value: 'bw', label: 'وزن بدن' },
                    ]}
                  />
                </div>
              </div>

              {/* Cover / Image Upload Section */}
              <div style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}>
                <input
                  ref={imgFileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  style={{ display: 'none' }}
                  onChange={handleUploadImageFile}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0, fontWeight: 700 }}>
                    تصویر یا پوستر حرکت (Cover / Poster Image)
                  </label>
                  <button
                    type="button"
                    onClick={() => imgFileRef.current?.click()}
                    disabled={uploadingImg}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 12px',
                      borderRadius: 9,
                      background: 'var(--acc)',
                      color: 'var(--on-acc)',
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: uploadingImg ? 'not-allowed' : 'pointer',
                      opacity: uploadingImg ? 0.7 : 1,
                    }}
                  >
                    <Icon name={uploadingImg ? 'hourglass' : 'image'} size={14} />
                    <span>{uploadingImg ? 'در حال آپلود...' : 'آپلود مستقیم فایل عکس'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://... یا پس از آپلود مستقیم به صورت خودکار پر می‌شود"
                  value={img}
                  onChange={e => setImg(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 12.5,
                    color: 'var(--label)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />

                {img && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                  }}>
                    <img
                      src={img}
                      alt="پیش‌نمایش پوستر"
                      style={{
                        width: 56,
                        height: 56,
                        objectFit: 'cover',
                        borderRadius: 8,
                        background: '#111',
                        border: '1px solid var(--sep)',
                      }}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>تصویر انتخاب‌شده</div>
                      <div style={{ fontSize: 11, color: 'var(--label-3)', direction: 'ltr', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {img}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImg('')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="حذف تصویر"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Video / GIF Upload Section */}
              <div style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}>
                <input
                  ref={vidFileRef}
                  type="file"
                  accept="video/mp4,video/webm,image/gif"
                  style={{ display: 'none' }}
                  onChange={handleUploadVideoFile}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <label className="adm-field-label" style={{ margin: 0, fontWeight: 700 }}>
                    ویدیو یا انیمیشن MP4 (Video / MP4 Animation)
                  </label>
                  <button
                    type="button"
                    onClick={() => vidFileRef.current?.click()}
                    disabled={uploadingVid}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 12px',
                      borderRadius: 9,
                      background: 'var(--acc)',
                      color: 'var(--on-acc)',
                      border: 'none',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: uploadingVid ? 'not-allowed' : 'pointer',
                      opacity: uploadingVid ? 0.7 : 1,
                    }}
                  >
                    <Icon name={uploadingVid ? 'hourglass' : 'play'} size={14} />
                    <span>{uploadingVid ? 'در حال آپلود ویدیو...' : 'آپلود مستقیم ویدیو MP4 / گیف'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://... یا پس از آپلود مستقیم به صورت خودکار پر می‌شود"
                  value={gif}
                  onChange={e => setGif(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 12.5,
                    color: 'var(--label)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />

                {gif && (
                  <div style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>پیش‌نمایش پخش ویدیو:</span>
                      <button
                        type="button"
                        onClick={() => setGif('')}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        <Icon name="trash" size={13} />
                        <span>حذف ویدیو</span>
                      </button>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'center',
                      background: '#000',
                      borderRadius: 8,
                      overflow: 'hidden',
                      maxHeight: 200,
                    }}>
                      {isVideoSrc(gif) ? (
                        <video
                          src={gif}
                          autoPlay
                          loop
                          muted
                          playsInline
                          controls
                          style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <img
                          src={gif}
                          alt="پیش‌نمایش ویدیو/گیف"
                          style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain' }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="adm-field-label">لینک آموزشی مرجع (YouTube / Aparat / Guide Link)</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="https://youtube.com/watch?v=..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    border: '1.5px solid var(--sep)',
                    fontSize: 13,
                    color: 'var(--label)',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
          )}

          {/* Footer Submit Buttons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--sep)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '9px 20px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label-2)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              انصراف
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {activeTab !== 'media' && (
                <button
                  type="button"
                  onClick={handleNextTab}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '9px 18px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    color: 'var(--label)',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>گام بعدی</span>
                  <span>←</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 24px',
                  borderRadius: 10,
                  background: 'var(--acc)',
                  border: 'none',
                  color: 'var(--on-acc, #fff)',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  opacity: saving ? 0.7 : 1,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 10px color-mix(in srgb, var(--acc) 35%, transparent)',
                }}
              >
                {saving ? 'در حال ذخیره...' : existing ? 'ذخیره تغییرات حرکت' : 'افزودن قطعی به کاتالوگ'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
