import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Field, TextInput, TextArea, EmptyState } from '../CoachEditorControls.jsx'

const EMPTY = { club: '', role: '', period: '', isCurrent: false, location: '', description: '', highlights: '' }

export default function CoachCareerManager({ careerTimeline, setCareerTimeline, toast }) {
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
      club: item.club || '',
      role: item.role || '',
      period: item.period || '',
      isCurrent: Boolean(item.isCurrent),
      location: item.location || '',
      description: item.description || '',
      highlights: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
    })
    setOpen(true)
  }

  const save = e => {
    e?.preventDefault()
    if (!form.club.trim() || !form.role.trim()) {
      toast('نام باشگاه و سمت مربیگری الزامی است.')
      return
    }
    const record = {
      id: editingId || `career_${Date.now()}`,
      club: form.club.trim(),
      role: form.role.trim(),
      period: form.period.trim(),
      isCurrent: form.isCurrent,
      location: form.location.trim(),
      description: form.description.trim(),
      highlights: form.highlights.split('\n').map(line => line.trim()).filter(Boolean),
    }
    setCareerTimeline(list => {
      if (editingId) {
        return list.map(item => (item.id === editingId
          ? record
          : (form.isCurrent ? { ...item, isCurrent: false } : item)))
      }
      const next = form.isCurrent ? list.map(item => ({ ...item, isCurrent: false })) : list
      return [record, ...next]
    })
    toast(editingId ? 'سابقه باشگاهی بروزرسانی شد.' : 'سابقه باشگاهی جدید اضافه شد.')
    setOpen(false)
  }

  const remove = item => {
    if (!confirm(`آیا از حذف سابقه «${item.club}» اطمینان دارید؟`)) return
    setCareerTimeline(list => list.filter(entry => entry.id !== item.id))
    toast('سابقه باشگاهی حذف شد.')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
          {toPersianDigits(careerTimeline.length)} سابقه ثبت شده
        </span>
        <button type="button" onClick={openAdd} className="ce-btn ce-btn-primary" style={{ padding: '6px 12px' }}>
          <Icon name="plus" size={13} />
          <span>افزودن سابقه</span>
        </button>
      </div>

      {open && (
        <form onSubmit={save} className="ce-card" style={{ padding: 14, borderColor: 'color-mix(in srgb, var(--acc) 40%, var(--sep))', background: 'var(--surface-2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            <Field label="نام باشگاه / مجموعه" required>
              <TextInput value={form.club} onChange={v => update('club', v)} placeholder="باشگاه انرژی پلاس" />
            </Field>
            <Field label="سمت مربیگری" required>
              <TextInput value={form.role} onChange={v => update('role', v)} placeholder="مربی بدنسازی و آمادگی جسمانی" />
            </Field>
            <Field label="بازه زمانی">
              <TextInput value={form.period} onChange={v => update('period', v)} placeholder="۱۳۹۹ تا ۱۴۰۲" />
            </Field>
            <Field label="شهر / موقعیت">
              <TextInput value={form.location} onChange={v => update('location', v)} placeholder="تهران" />
            </Field>
          </div>

          <div style={{ marginTop: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, color: 'var(--label-2)', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.isCurrent} onChange={e => update('isCurrent', e.target.checked)} />
              <span>این سابقه، محل فعالیت فعلی است</span>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
            <Field label="توضیح کوتاه">
              <TextArea rows={3} value={form.description} onChange={v => update('description', v)} placeholder="مسئولیت‌ها و دستاوردهای این دوره..." />
            </Field>
            <Field label="نکات برجسته (هر خط یک مورد)">
              <TextArea rows={3} value={form.highlights} onChange={v => update('highlights', v)} placeholder={'افزایش ۴۰٪ حفظ شاگردان\nطراحی برنامه تیم نوجوانان'} />
            </Field>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <button type="button" className="ce-btn ce-btn-ghost" onClick={() => setOpen(false)}>انصراف</button>
            <button type="submit" className="ce-btn ce-btn-primary">
              <Icon name="check" size={13} />
              <span>{editingId ? 'ذخیره تغییرات' : 'ثبت سابقه'}</span>
            </button>
          </div>
        </form>
      )}

      {careerTimeline.length === 0 ? (
        !open && (
          <EmptyState
            icon="briefcase"
            title="سابقه باشگاهی ثبت نشده"
            text="سابقه همکاری با باشگاه‌ها و مجموعه‌های ورزشی، مسیر حرفه‌ای مربی را برای ورزشکار روشن می‌کند."
            actionLabel="افزودن سابقه باشگاهی"
            onAction={openAdd}
          />
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {careerTimeline.map(item => (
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
                    background: 'var(--surface-3, var(--surface-2))',
                    color: 'var(--label-2)',
                    flexShrink: 0,
                  }}
                >
                  <Icon name="briefcase" size={16} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{item.club}</span>
                    {item.isCurrent && (
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 800,
                          padding: '1px 7px',
                          borderRadius: 999,
                          background: 'color-mix(in srgb, var(--green) 14%, transparent)',
                          color: 'var(--green)',
                        }}
                      >
                        اکنون
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {[item.role, item.period, item.location].filter(Boolean).join(' · ')}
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
          ))}
        </div>
      )}
    </div>
  )
}
