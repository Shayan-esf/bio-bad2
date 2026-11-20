import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Field, TextInput, Select, EmptyState } from '../CoachEditorControls.jsx'

const HONOR_TYPES = [
  { value: 'gold_medal', label: 'مدال طلا', icon: 'trophy' },
  { value: 'silver_medal', label: 'مدال نقره', icon: 'medal' },
  { value: 'bronze_medal', label: 'مدال برنز', icon: 'medal' },
  { value: 'championship', label: 'قهرمانی مسابقات', icon: 'crown' },
  { value: 'certification', label: 'گواهینامه بین‌المللی', icon: 'shieldCheck' },
  { value: 'special', label: 'رکورد یا عنوان ویژه', icon: 'star' },
]

const typeOf = value => HONOR_TYPES.find(t => t.value === value) || HONOR_TYPES[0]

const EMPTY = { title: '', issuer: '', year: '۱۴۰۳', type: 'gold_medal', rank: '' }

export default function CoachHonorsManager({ honors, setHonors, toast }) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY)
    setOpen(true)
  }

  const openEdit = item => {
    setEditingId(item.id)
    setForm({
      title: item.title || '',
      issuer: item.issuer || '',
      year: item.year || '',
      type: item.type || 'gold_medal',
      rank: item.rank || '',
    })
    setOpen(true)
  }

  const save = e => {
    e?.preventDefault()
    if (!form.title.trim()) {
      toast('عنوان دستاورد یا مدال را وارد کنید.')
      return
    }
    const record = {
      id: editingId || `hnr_${Date.now()}`,
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      year: form.year.trim(),
      type: form.type,
      rank: form.rank.trim(),
    }
    setHonors(list => (editingId ? list.map(item => (item.id === editingId ? record : item)) : [...list, record]))
    toast(editingId ? 'دستاورد بروزرسانی شد.' : 'دستاورد جدید اضافه شد.')
    setOpen(false)
  }

  const remove = item => {
    if (!confirm(`آیا از حذف «${item.title}» اطمینان دارید؟`)) return
    setHonors(list => list.filter(entry => entry.id !== item.id))
    toast('دستاورد حذف شد.')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
          {toPersianDigits(honors.length)} دستاورد ثبت شده
        </span>
        <button type="button" onClick={openAdd} className="ce-btn ce-btn-primary" style={{ padding: '6px 12px' }}>
          <Icon name="plus" size={13} />
          <span>افزودن دستاورد</span>
        </button>
      </div>

      {open && (
        <form onSubmit={save} className="ce-card" style={{ padding: 14, borderColor: 'color-mix(in srgb, var(--acc) 40%, var(--sep))', background: 'var(--surface-2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            <Field label="عنوان دستاورد" required>
              <TextInput value={form.title} onChange={v => update('title', v)} placeholder="مثال: مدال طلای مسابقات کشوری" />
            </Field>
            <Field label="مرجع / برگزارکننده">
              <TextInput value={form.issuer} onChange={v => update('issuer', v)} placeholder="فدراسیون بدنسازی" />
            </Field>
            <Field label="سال">
              <TextInput value={form.year} onChange={v => update('year', v)} placeholder="۱۴۰۳" dir="ltr" />
            </Field>
            <Field label="نوع">
              <Select value={form.type} onChange={v => update('type', v)} options={HONOR_TYPES.map(t => ({ value: t.value, label: t.label }))} />
            </Field>
            <Field label="عنوان نمایشی (اختیاری)">
              <TextInput value={form.rank} onChange={v => update('rank', v)} placeholder="قهرمان دسته ۹۰ کیلوگرم" />
            </Field>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <button type="button" className="ce-btn ce-btn-ghost" onClick={() => setOpen(false)}>انصراف</button>
            <button type="submit" className="ce-btn ce-btn-primary">
              <Icon name="check" size={13} />
              <span>{editingId ? 'ذخیره تغییرات' : 'ثبت دستاورد'}</span>
            </button>
          </div>
        </form>
      )}

      {honors.length === 0 ? (
        !open && (
          <EmptyState
            icon="trophy"
            title="هنوز دستاوردی ثبت نشده"
            text="مدال‌ها، قهرمانی‌ها و گواهینامه‌های بین‌المللی اعتماد ورزشکار را به‌شکل محسوسی بالا می‌برند."
            actionLabel="افزودن اولین دستاورد"
            onAction={openAdd}
          />
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {honors.map(item => {
            const type = typeOf(item.type)
            return (
              <div key={item.id} className="ce-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'color-mix(in srgb, var(--amber) 13%, transparent)',
                      color: 'var(--amber)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name={type.icon} size={16} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                      {[item.rank, item.issuer, item.year && `سال ${toPersianDigits(item.year)}`].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 6 }} onClick={() => openEdit(item)} title="ویرایش">
                    <Icon name="pencil" size={13} />
                  </button>
                  <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 6, color: 'var(--red)' }} onClick={() => remove(item)} title="حذف">
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
