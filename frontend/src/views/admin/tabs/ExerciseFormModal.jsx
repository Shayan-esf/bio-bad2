import Icon from '@shared/ui/Icon.jsx'
import React, { useState, useEffect, useRef } from 'react'
import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'
import { BODYPARTS, CATEGORIES, isVideoSrc } from '@domains/exercises/lib/exercises.js'
import { BODYPART_LABELS, CATEGORY_LABELS, CustomSelect, DIFFICULTY_MAP, fileToBase64 } from './AdminExerciseFormBits.jsx'
import { MUSCLES, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { api } from '@shared/api/api.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'

export function ExerciseFormModal({ existing, onClose, onSaved }) {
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
