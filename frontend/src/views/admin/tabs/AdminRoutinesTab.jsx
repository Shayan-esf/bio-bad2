import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { allExercises } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import WorkoutSetSchemePicker from '@domains/workout/components/WorkoutSetSchemePicker.jsx'
import { RoutineProgramModal } from './RoutineProgramModal.jsx'
import CustomSelect from '../components/CustomSelect.jsx'

const DIFFICULTY_MAP = {
  beginner: { label: 'مبتدی', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
  intermediate: { label: 'متوسط', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' },
  advanced: { label: 'پیشرفته', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
}


export default function AdminRoutinesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [routines, setRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterQuery, setFilterQuery] = useState('')
  const [diffFilter, setDiffFilter] = useState('all')
  const [scopeFilter, setScopeFilter] = useState('all')

  const fetchRoutines = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/system-routines')
      setRoutines(res?.systemRoutines || [])
    } catch (err) {
      toast(err.message || 'خطا در دریافت برنامه‌های تمرینی')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoutines()
  }, [])

  // The program editor opens through the shared sheet container: the editor used to paint its
  // own layer at z-index 9999, and anything the tab opened while it was up — this delete
  // confirm, an image picker — landed under it and could not be pressed.
  const openProgramModal = program => openSheet(
    close => <RoutineProgramModal program={program} onClose={close} onSaved={fetchRoutines} />,
    { kind: 'center' }
  )

  const handleDelete = (prog, e) => {
    e?.stopPropagation?.()
    confirmSheet({
      title: `حذف برنامه «${prog.nameFa || prog.name}»`,
      message: 'آیا از حذف این برنامه رسمی اطمینان دارید؟',
      confirmText: 'حذف برنامه',
      onConfirm: async () => {
        try {
          await api('/api/admin/system-routines/delete', {
            method: 'POST',
            body: JSON.stringify({ id: prog.id }),
          })
          setRoutines(prev => prev.filter(r => r.id !== prog.id))
          toast('برنامه با موفقیت حذف شد')
        } catch (err) {
          toast(err.message || 'خطا در حذف برنامه')
        }
      },
    })
  }

  const handleTogglePublished = async (prog, e) => {
    e?.stopPropagation?.()
    const nextPublished = prog.published === false
    try {
      const res = await api('/api/admin/system-routines/status', {
        method: 'POST',
        body: JSON.stringify({ id: prog.id, published: nextPublished }),
      })
      setRoutines(prev => prev.map(r => (
        r.id === prog.id ? { ...r, ...(res?.systemRoutine || {}), published: nextPublished } : r
      )))
      toast(nextPublished
        ? 'برنامه عمومی شد و در دسترس مربیان قرار گرفت'
        : 'برنامه به پیش‌نویس خصوصی ادمین منتقل شد')
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت انتشار برنامه')
    }
  }

  const filtered = useMemo(() => {
    return routines.filter(r => {
      const q = filterQuery.trim().toLowerCase()
      if (q && !r.name.toLowerCase().includes(q) && !(r.nameFa || '').toLowerCase().includes(q)) {
        return false
      }
      if (diffFilter !== 'all' && r.difficulty !== diffFilter) return false
      if (scopeFilter === 'public' && r.published === false) return false
      if (scopeFilter === 'private' && r.published !== false) return false
      return true
    })
  }, [routines, filterQuery, diffFilter, scopeFilter])

  return (
    <div className="adm-tab-pane" style={{ direction: 'rtl' }}>
      {/* 1. Header Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)', margin: 0 }}>
              بانک الگوها و برنامه‌های تمرینی رسمی
            </h2>
            <span style={{
              padding: '2px 9px',
              borderRadius: 8,
              background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
              color: 'var(--acc)',
              fontSize: 12,
              fontWeight: 800,
            }}>
              {toPersianDigits(routines.length)} برنامه
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
            پک‌های عمومی برای مربیان در دسترس‌اند؛ پک‌های خصوصی فقط پیش‌نویس همین پنل‌اند
          </div>
        </div>

        <button
          type="button"
          onClick={() => openProgramModal(null)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '10px 16px',
            borderRadius: 12,
            background: 'var(--acc)',
            color: 'var(--on-acc)',
            border: 'none',
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 25%, transparent)',
          }}
        >
          <Icon name="plus" size={15} />
          <span>طراحی برنامه تمرینی جدید</span>
        </button>
      </div>

      {/* 2. Filter Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'inline-flex', gap: 4, padding: 3, borderRadius: 11, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
          {[
            { id: 'all', label: `همه (${toPersianDigits(routines.length)})` },
            { id: 'public', label: `موارد عمومی ادمین (${toPersianDigits(routines.filter(r => r.published !== false).length)})` },
            { id: 'private', label: `پکیج‌های خصوصی ادمین (${toPersianDigits(routines.filter(r => r.published === false).length)})` },
          ].map(chip => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setScopeFilter(chip.id)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: 'none',
                background: scopeFilter === chip.id ? 'var(--surface)' : 'transparent',
                color: scopeFilter === chip.id ? 'var(--label)' : 'var(--label-3)',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: scopeFilter === chip.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            type="text"
            placeholder="جستجوی برنامه بر اساس نام فارسی یا انگلیسی..."
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              fontSize: 13,
              color: 'var(--label)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ width: 150 }}>
          <CustomSelect
            value={diffFilter}
            onChange={e => setDiffFilter(e.target.value)}
            options={[
              { value: 'all', label: 'همه سطوح' },
              { value: 'beginner', label: 'مبتدی' },
              { value: 'intermediate', label: 'متوسط' },
              { value: 'advanced', label: 'پیشرفته' },
            ]}
          />
        </div>
      </div>

      {/* 3. List of Programs */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
          در حال بارگذاری برنامه‌های تمرینی...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          borderRadius: 16,
          background: 'var(--surface-2)',
          border: '1px dashed var(--sep)',
          color: 'var(--label-3)',
        }}>
          <Icon name="clipboard" size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--label)' }}>برنامه‌ای یافت نشد</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            برای ثبت اولین الگوی تمرینی رسمی روی دکمه «طراحی برنامه تمرینی جدید» کلیک کنید.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
          {filtered.map(p => {
            const diffInfo = DIFFICULTY_MAP[p.difficulty] || DIFFICULTY_MAP.intermediate
            const totalExercises = (p.routines || []).reduce((acc, r) => acc + (r.exercises || r.ex || []).length, 0)

            return (
              <div
                key={p.id}
                style={{
                  padding: '18px 20px',
                  borderRadius: 16,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                      {p.nameFa || p.name}
                    </h3>
                    {p.name && (
                      <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 2, direction: 'ltr', textAlign: 'right' }}>
                        {p.name}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 800,
                      background: diffInfo.bg,
                      color: diffInfo.color,
                    }}>
                      {diffInfo.label}
                    </span>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      fontSize: 10.5,
                      fontWeight: 700,
                      background: p.published === false ? 'var(--surface-3)' : 'color-mix(in srgb, var(--acc) 12%, transparent)',
                      color: p.published === false ? 'var(--label-3)' : 'var(--acc)',
                    }}>
                      {p.published === false ? 'پیش‌نویس خصوصی' : 'منتشرشده عمومی'}
                    </span>
                  </div>
                </div>

                {p.description && (
                  <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.5 }}>
                    {p.description}
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 11.5,
                  color: 'var(--label-3)',
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Icon name="calendar" size={13} />
                    <span>{toPersianDigits(p.daysPerWeek || (p.routines || []).length)} روز در هفته</span>
                  </div>
                  <span>·</span>
                  <div>
                    <span>{toPersianDigits(totalExercises)} حرکت در کل دوره</span>
                  </div>
                </div>

                {/* Days Breakdown */}
                {Array.isArray(p.routines) && p.routines.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {p.routines.map((r, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: 11.5,
                          color: 'var(--label)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '4px 6px',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>• {r.name}</span>
                        <span style={{ color: 'var(--label-3)' }}>{toPersianDigits((r.exercises || r.ex || []).length)} حرکت</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer Buttons */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 8,
                  marginTop: 6,
                  paddingTop: 10,
                  borderTop: '1px solid var(--sep)',
                }}>
                  <button
                    type="button"
                    onClick={e => handleTogglePublished(p, e)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      color: 'var(--label-2)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {p.published === false ? 'انتشار عمومی' : 'خصوصی‌سازی'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openProgramModal(p)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      color: 'var(--label)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ویرایش
                  </button>

                  <button
                    type="button"
                    onClick={e => handleDelete(p, e)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      color: '#ef4444',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    حذف
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
    </div>
  )
}
