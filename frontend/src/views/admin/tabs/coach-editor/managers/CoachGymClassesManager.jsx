import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'
import { Field, TextInput, TextArea, EmptyState, toEnglishDigits } from '../CoachEditorControls.jsx'

const EMPTY = {
  title: '',
  tier: 'نیمه‌خصوصی',
  level: 'تمام سطوح',
  days: 'شنبه، دوشنبه، چهارشنبه',
  time: '۱۸:۰۰ الی ۱۹:۳۰',
  venue: '',
  price: '1800000',
  period: 'ترم ماهانه',
  capacity: '6',
  booked: '0',
  features: '',
}

const splitList = value => String(value || '').split(/[،,]/).map(part => part.trim()).filter(Boolean)

export default function CoachGymClassesManager({ gymClasses, setGymClasses, toast }) {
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
      tier: item.tier || '',
      level: item.level || '',
      days: Array.isArray(item.days) ? item.days.join('، ') : (item.days || ''),
      time: item.time || '',
      venue: item.venue || '',
      price: item.price ? String(item.price) : '',
      period: item.period || 'ترم ماهانه',
      capacity: item.capacity ? String(item.capacity) : '6',
      booked: item.booked ? String(item.booked) : '0',
      features: Array.isArray(item.features) ? item.features.join('\n') : '',
    })
    setOpen(true)
  }

  const save = e => {
    e?.preventDefault()
    if (!form.title.trim()) return toast('عنوان کلاس حضوری را وارد کنید.')
    const days = splitList(form.days)
    const time = form.time.trim()
    const capacity = Number(toEnglishDigits(form.capacity)) || 1
    const booked = Math.min(capacity, Math.max(0, Number(toEnglishDigits(form.booked)) || 0))
    const record = {
      id: editingId || `class_${Date.now()}`,
      title: form.title.trim(),
      tier: form.tier.trim() || 'نیمه‌خصوصی',
      level: form.level.trim() || 'تمام سطوح',
      days,
      time,
      schedule: [days.join('، '), time].filter(Boolean).join(' • '),
      venue: form.venue.trim(),
      price: Number(toEnglishDigits(form.price)) || 0,
      period: form.period.trim() || 'ترم ماهانه',
      capacity,
      booked,
      freeSeats: Math.max(0, capacity - booked),
      isFull: booked >= capacity,
      category: 'in_person',
      features: form.features.split('\n').map(line => line.trim()).filter(Boolean),
    }
    setGymClasses(list => (editingId ? list.map(item => (item.id === editingId ? record : item)) : [...list, record]))
    toast(editingId ? 'کلاس حضوری بروزرسانی شد.' : 'کلاس حضوری جدید اضافه شد.')
    setOpen(false)
  }

  const remove = item => {
    if (!confirm(`آیا از حذف کلاس «${item.title}» اطمینان دارید؟`)) return
    setGymClasses(list => list.filter(entry => entry.id !== item.id))
    toast('کلاس حضوری حذف شد.')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
          {toPersianDigits(gymClasses.length)} کلاس حضوری — همین کلاس‌ها برنامه هفتگی صفحه مربی را می‌سازند
        </span>
        <button type="button" onClick={openAdd} className="ce-btn ce-btn-primary" style={{ padding: '6px 12px' }}>
          <Icon name="plus" size={13} />
          <span>افزودن کلاس</span>
        </button>
      </div>

      {open && (
        <form onSubmit={save} className="ce-card" style={{ padding: 14, borderColor: 'color-mix(in srgb, var(--acc) 40%, var(--sep))', background: 'var(--surface-2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <Field label="عنوان کلاس" required>
              <TextInput value={form.title} onChange={v => update('title', v)} placeholder="سانس نیمه‌خصوصی هایپرتروفی" />
            </Field>
            <Field label="نوع برگزاری">
              <TextInput value={form.tier} onChange={v => update('tier', v)} placeholder="نیمه‌خصوصی / گروهی / خصوصی" />
            </Field>
            <Field label="سطح">
              <TextInput value={form.level} onChange={v => update('level', v)} placeholder="تمام سطوح" />
            </Field>
            <Field label="روزهای هفته (با ویرگول)">
              <TextInput value={form.days} onChange={v => update('days', v)} placeholder="شنبه، دوشنبه، چهارشنبه" />
            </Field>
            <Field label="ساعت برگزاری">
              <TextInput value={form.time} onChange={v => update('time', v)} placeholder="۱۸:۰۰ الی ۱۹:۳۰" />
            </Field>
            <Field label="محل برگزاری">
              <TextInput value={form.venue} onChange={v => update('venue', v)} placeholder="سالن اصلی باشگاه - بخش وزنه آزاد" />
            </Field>
            <Field label="شهریه (تومان)">
              <TextInput value={form.price} onChange={v => update('price', v)} dir="ltr" placeholder="1800000" />
            </Field>
            <Field label="دوره پرداخت">
              <TextInput value={form.period} onChange={v => update('period', v)} placeholder="ترم ماهانه / هر جلسه" />
            </Field>
            <Field label="ظرفیت">
              <TextInput value={form.capacity} onChange={v => update('capacity', v)} dir="ltr" />
            </Field>
            <Field label="ظرفیت پرشده">
              <TextInput value={form.booked} onChange={v => update('booked', v)} dir="ltr" />
            </Field>
          </div>

          <div style={{ marginTop: 10 }}>
            <Field label="ویژگی‌های کلاس (هر خط یک مورد)">
              <TextArea rows={3} value={form.features} onChange={v => update('features', v)} placeholder={'نظارت مستقیم روی تک‌تک ست‌ها\nظرفیت محدود برای کیفیت بالاتر'} />
            </Field>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
            <button type="button" className="ce-btn ce-btn-ghost" onClick={() => setOpen(false)}>انصراف</button>
            <button type="submit" className="ce-btn ce-btn-primary">
              <Icon name="check" size={13} />
              <span>{editingId ? 'ذخیره تغییرات' : 'ثبت کلاس'}</span>
            </button>
          </div>
        </form>
      )}

      {gymClasses.length === 0 ? (
        !open && (
          <EmptyState
            icon="calendar"
            title="کلاس حضوری ثبت نشده"
            text="با ثبت کلاس و سانس‌های حضوری، برنامه هفتگی و کارت‌های شهریه در صفحه مربی به‌صورت خودکار ساخته می‌شوند."
            actionLabel="افزودن اولین کلاس"
            onAction={openAdd}
          />
        )
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
          {gymClasses.map(item => (
            <div key={item.id} className="ce-card" style={{ padding: 12, background: 'var(--surface-2)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'color-mix(in srgb, var(--acc) 12%, transparent)',
                      color: 'var(--acc)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="calendar" size={16} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{item.title}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                      {[item.tier, item.level].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 999,
                    flexShrink: 0,
                    background: item.isFull
                      ? 'color-mix(in srgb, var(--red) 12%, transparent)'
                      : 'color-mix(in srgb, var(--green) 12%, transparent)',
                    color: item.isFull ? 'var(--red)' : 'var(--green)',
                  }}
                >
                  {item.isFull ? 'تکمیل' : `${toPersianDigits(item.freeSeats ?? 0)} جای خالی`}
                </span>
              </div>

              <div style={{ marginTop: 9, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {item.schedule && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.8, color: 'var(--label-2)' }}>
                    <Icon name="clock" size={11} />
                    <span>{item.schedule}</span>
                  </div>
                )}
                {item.venue && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.8, color: 'var(--label-3)' }}>
                    <Icon name="pin" size={11} />
                    <span>{item.venue}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--sep)' }}>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label)' }}>
                  {formatToman(item.price)} <span style={{ fontSize: 10, fontWeight: 500, color: 'var(--label-3)' }}>تومان / {item.period}</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 5 }} onClick={() => openEdit(item)} title="ویرایش">
                    <Icon name="pencil" size={12} />
                  </button>
                  <button type="button" className="ce-btn ce-btn-ghost" style={{ padding: 5, color: 'var(--red)' }} onClick={() => remove(item)} title="حذف">
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
