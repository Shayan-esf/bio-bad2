import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { uploadCoachMedia } from '@domains/coaching/lib/coach-media.js'
import { Field, TextInput, TextArea, EmptyState, toEnglishDigits } from '../CoachEditorControls.jsx'

const CATEGORY_OPTIONS = [
  'چربی‌سوزی و عضله‌سازی',
  'افزایش وزن و حجم',
  'اصلاح ناهنجاری قامتی',
  'آمادگی مسابقات',
  'فیتنس بانوان',
]

const EMPTY = {
  traineeName: '',
  traineeRole: '',
  category: CATEGORY_OPTIONS[0],
  durationWeeks: '12',
  startWeight: '',
  endWeight: '',
  startFatPct: '',
  endFatPct: '',
  beforePhoto: '',
  afterPhoto: '',
  story: '',
  keyResults: '',
  completedDate: '۱۴۰۴',
}

function PhotoBox({ label, url, uploading, onPick, onClear }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label-2)' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={onPick}
          style={{
            width: 66,
            height: 66,
            borderRadius: 14,
            overflow: 'hidden',
            border: '2px dashed var(--sep)',
            background: 'var(--surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--label-3)',
            cursor: 'pointer',
            flexShrink: 0,
            padding: 0,
          }}
          title="انتخاب عکس از دستگاه"
        >
          {uploading ? (
            <Icon name="reset" size={18} />
          ) : url ? (
            <img src={publicMediaUrl(url)} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Icon name="camera" size={20} />
          )}
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <button type="button" className="ce-btn ce-btn-soft" style={{ padding: '5px 9px', fontSize: 11 }} onClick={onPick} disabled={uploading}>
            <Icon name="camera" size={12} />
            <span>{uploading ? 'در حال آپلود...' : url ? 'تغییر عکس' : 'آپلود عکس'}</span>
          </button>
          {url && (
            <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: '3px 7px', fontSize: 10.5, color: 'var(--red)' }} onClick={onClear}>
              حذف عکس
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CoachCaseStudiesManager({ caseStudies, setCaseStudies, toast }) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [uploadingSide, setUploadingSide] = useState(null)
  const beforeRef = useRef(null)
  const afterRef = useRef(null)

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY)
    setOpen(true)
  }

  const openEdit = item => {
    setEditingId(item.id)
    setForm({
      traineeName: item.traineeName || '',
      traineeRole: item.traineeRole || '',
      category: item.category || CATEGORY_OPTIONS[0],
      durationWeeks: String(item.durationWeeks || '12'),
      startWeight: item.startWeight ? String(item.startWeight) : '',
      endWeight: item.endWeight ? String(item.endWeight) : '',
      startFatPct: item.startFatPct ? String(item.startFatPct) : '',
      endFatPct: item.endFatPct ? String(item.endFatPct) : '',
      beforePhoto: item.beforePhoto || '',
      afterPhoto: item.afterPhoto || '',
      story: item.story || '',
      keyResults: Array.isArray(item.keyResults) ? item.keyResults.join('\n') : '',
      completedDate: item.completedDate || '۱۴۰۴',
    })
    setOpen(true)
  }

  const handleUpload = async (side, event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      setUploadingSide(side)
      const url = await uploadCoachMedia(file, `coach_case_${side}`)
      update(side === 'before' ? 'beforePhoto' : 'afterPhoto', url)
      toast(side === 'before' ? 'عکس قبل از دوره آپلود شد.' : 'عکس بعد از دوره آپلود شد.')
    } catch (err) {
      toast(err?.message || 'خطا در آپلود عکس کیس‌استادی')
    } finally {
      setUploadingSide(null)
    }
  }

  const save = e => {
    e?.preventDefault()
    if (!form.traineeName.trim()) return toast('نام یا شناسه شاگرد را وارد کنید.')
    if (!form.beforePhoto.trim() || !form.afterPhoto.trim()) return toast('عکس قبل و بعد از دوره را آپلود کنید.')
    if (!form.story.trim()) return toast('داستان تحول شاگرد را بنویسید.')
    const weeks = Number(toEnglishDigits(form.durationWeeks)) || 12
    const numeric = value => (value ? Number(toEnglishDigits(value)) : null)
    const record = {
      id: editingId || `cs_${Date.now()}`,
      traineeName: form.traineeName.trim(),
      traineeRole: form.traineeRole.trim(),
      category: form.category.trim(),
      durationWeeks: weeks,
      durationText: `${toPersianDigits(weeks)} هفته`,
      startWeight: numeric(form.startWeight),
      endWeight: numeric(form.endWeight),
      startFatPct: numeric(form.startFatPct),
      endFatPct: numeric(form.endFatPct),
      beforePhoto: form.beforePhoto.trim(),
      afterPhoto: form.afterPhoto.trim(),
      story: form.story.trim(),
      keyResults: form.keyResults.split('\n').map(line => line.trim()).filter(Boolean),
      completedDate: form.completedDate.trim(),
    }
    setCaseStudies(list => (editingId ? list.map(item => (item.id === editingId ? record : item)) : [...list, record]))
    toast(editingId ? 'کیس‌استادی بروزرسانی شد.' : 'کیس‌استادی جدید اضافه شد.')
    setOpen(false)
  }

  const remove = item => {
    if (!confirm(`آیا از حذف کیس‌استادی «${item.traineeName}» اطمینان دارید؟`)) return
    setCaseStudies(list => list.filter(entry => entry.id !== item.id))
    toast('کیس‌استادی حذف شد.')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
          {toPersianDigits(caseStudies.length)} کیس‌استادی ثبت شده
        </span>
        <button type="button" onClick={openAdd} className="ce-btn ce-btn-primary" style={{ padding: '6px 12px' }}>
          <Icon name="plus" size={13} />
          <span>افزودن کیس‌استادی</span>
        </button>
      </div>

      <input ref={beforeRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUpload('before', e)} />
      <input ref={afterRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUpload('after', e)} />

      {open && (
        <form onSubmit={save} className="ce-card" style={{ padding: 14, borderColor: 'color-mix(in srgb, var(--acc) 40%, var(--sep))', background: 'var(--surface-2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <Field label="نام شاگرد" required>
              <TextInput value={form.traineeName} onChange={v => update('traineeName', v)} placeholder="مثال: سارا محمدی" />
            </Field>
            <Field label="شغل / جایگاه">
              <TextInput value={form.traineeRole} onChange={v => update('traineeRole', v)} placeholder="کارمند، دانشجو..." />
            </Field>
            <Field label="دسته‌بندی">
              <TextInput value={form.category} onChange={v => update('category', v)} placeholder="چربی‌سوزی و عضله‌سازی" />
            </Field>
            <Field label="مدت دوره (هفته)">
              <TextInput value={form.durationWeeks} onChange={v => update('durationWeeks', v)} dir="ltr" />
            </Field>
            <Field label="وزن شروع (kg)">
              <TextInput value={form.startWeight} onChange={v => update('startWeight', v)} dir="ltr" placeholder="92" />
            </Field>
            <Field label="وزن پایان (kg)">
              <TextInput value={form.endWeight} onChange={v => update('endWeight', v)} dir="ltr" placeholder="78" />
            </Field>
            <Field label="درصد چربی شروع">
              <TextInput value={form.startFatPct} onChange={v => update('startFatPct', v)} dir="ltr" placeholder="28" />
            </Field>
            <Field label="درصد چربی پایان">
              <TextInput value={form.endFatPct} onChange={v => update('endFatPct', v)} dir="ltr" placeholder="18" />
            </Field>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 12 }}>
            <PhotoBox
              label="عکس قبل از دوره"
              url={form.beforePhoto}
              uploading={uploadingSide === 'before'}
              onPick={() => beforeRef.current?.click()}
              onClear={() => update('beforePhoto', '')}
            />
            <PhotoBox
              label="عکس بعد از دوره"
              url={form.afterPhoto}
              uploading={uploadingSide === 'after'}
              onPick={() => afterRef.current?.click()}
              onClear={() => update('afterPhoto', '')}
            />
            <div style={{ flex: '1 1 180px', minWidth: 160 }}>
              <Field label="تاریخ پایان">
                <TextInput value={form.completedDate} onChange={v => update('completedDate', v)} placeholder="۱۴۰۴" />
              </Field>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
            <Field label="داستان تحول شاگرد" required>
              <TextArea rows={3} value={form.story} onChange={v => update('story', v)} placeholder="از کجا شروع کرد، چه چالشی داشت و چه تغییری ایجاد شد..." />
            </Field>
            <Field label="نتایج کلیدی (هر خط یک مورد)">
              <TextArea rows={3} value={form.keyResults} onChange={v => update('keyResults', v)} placeholder={'کاهش ۱۴ کیلوگرم وزن\nبهبود قابل‌مشاهده فرم شانه و کمر'} />
            </Field>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <button type="button" className="ce-btn ce-btn-ghost" onClick={() => setOpen(false)}>انصراف</button>
            <button type="submit" className="ce-btn ce-btn-primary">
              <Icon name="check" size={13} />
              <span>{editingId ? 'ذخیره تغییرات' : 'ثبت کیس‌استادی'}</span>
            </button>
          </div>
        </form>
      )}

      {caseStudies.length === 0 ? (
        !open && (
          <EmptyState
            icon="chartLine"
            title="کیس‌استادی ثبت نشده"
            text="یک تصویر قبل و بعد واقعی، قوی‌ترین دلیل برای انتخاب مربی است. حداقل یک نمونه موفق ثبت کنید."
            actionLabel="افزودن اولین کیس‌استادی"
            onAction={openAdd}
          />
        )
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
          {caseStudies.map(item => (
            <div key={item.id} className="ce-card" style={{ padding: 10, background: 'var(--surface-2)' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  {[item.beforePhoto, item.afterPhoto].map((src, i) => (
                    <div key={i} style={{ position: 'relative', width: 52, height: 64, borderRadius: 10, overflow: 'hidden', background: 'var(--surface-3, var(--surface))' }}>
                      {src && <img src={publicMediaUrl(src)} alt={i === 0 ? 'قبل' : 'بعد'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                      <span
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          insetInline: 0,
                          fontSize: 8,
                          fontWeight: 900,
                          textAlign: 'center',
                          padding: '1px 0',
                          background: 'rgba(0,0,0,0.62)',
                          color: '#fff',
                        }}
                      >
                        {i === 0 ? 'قبل' : 'بعد'}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{item.traineeName}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {[item.category, item.durationText, item.traineeRole].filter(Boolean).join(' · ')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                    {item.startWeight && item.endWeight && (
                      <span style={{ fontSize: 9.5, padding: '1px 6px', borderRadius: 999, background: 'var(--surface)', color: 'var(--label-2)' }}>
                        {toPersianDigits(item.startWeight)} → {toPersianDigits(item.endWeight)} kg
                      </span>
                    )}
                    {item.startFatPct && item.endFatPct && (
                      <span style={{ fontSize: 9.5, padding: '1px 6px', borderRadius: 999, background: 'var(--surface)', color: 'var(--label-2)' }}>
                        چربی {toPersianDigits(item.startFatPct)}٪ → {toPersianDigits(item.endFatPct)}٪
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginTop: 6 }}>
                <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 5 }} onClick={() => openEdit(item)} title="ویرایش">
                  <Icon name="pencil" size={12} />
                </button>
                <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 5, color: 'var(--red)' }} onClick={() => remove(item)} title="حذف">
                  <Icon name="trash" size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
