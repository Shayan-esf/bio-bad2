import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { CLASS_PRESETS } from '../constants/class-presets.js'

const DEFAULTS = {
  title: '',
  coachName: 'استاد شایان',
  schedule: '۱۸:۳۰ الی ۲۰:۰۰ • روزهای زوج',
  location: 'سالن شماره ۱ فیتنس',
  capacity: 12,
  plannedSessions: 12,
}

export default function AddClassSheet({ onCreate, onClose }) {
  const [form, setForm] = useState(DEFAULTS)
  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const applyPreset = preset =>
    setForm(prev => ({
      ...prev,
      title: preset.title,
      location: preset.location,
      schedule: preset.schedule,
      capacity: preset.capacity,
      plannedSessions: preset.totalPlannedSessions,
    }))

  const submit = e => {
    e.preventDefault()
    const title = form.title.trim()
    if (!title) return

    onCreate({
      id: `cls_${Date.now()}`,
      title,
      coachName: form.coachName.trim() || 'مربی ارشد',
      schedule: form.schedule.trim() || DEFAULTS.schedule,
      location: form.location.trim() || 'سالن شماره ۱',
      capacity: Number(form.capacity) || 12,
      booked: 0,
      waitlistCount: 0,
      totalPlannedSessions: Number(form.plannedSessions) || 12,
      completedSessions: 0,
      status: 'available',
      enrolledTrainees: [],
      createdAt: new Date().toISOString(),
    })
    onClose()
  }

  return (
    <SheetShell
      title="تعریف سانس و کلاس جدید"
      subtitle="ثبت در برنامه هفتگی باشگاه و بازگشایی ظرفیت ثبت‌نام"
      icon="dumbbell"
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>انصراف</Button>
          <Button variant="primary" type="submit" form="class-create-form" className="class-sheet__btn">
            ثبت و ذخیره سانس
          </Button>
        </>
      }
    >
      <form id="class-create-form" onSubmit={submit} className="class-form">
        <div>
          <span className="class-form__label">الگوهای پیش‌فرض و سریع:</span>
          <div className="dossier-rail" role="group" aria-label="الگوهای آماده سانس">
            {CLASS_PRESETS.map(preset => (
              <button
                key={preset.title}
                type="button"
                onClick={() => applyPreset(preset)}
                className="dossier-chip"
              >
                <Icon name="plus" size={12} />
                <span>{preset.title.split('(')[0].trim()}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="class-form__label" htmlFor="class-title">عنوان کلاس یا سانس:</label>
          <input
            id="class-title"
            type="text"
            required
            value={form.title}
            onChange={e => setField('title', e.target.value)}
            placeholder="مثلاً: سانس کراس‌فیت و آمادگی جسمانی عصر"
            className="field"
          />
        </div>

        <div className="class-form__grid">
          <div>
            <label className="class-form__label" htmlFor="class-coach">مربی مسئول دوره:</label>
            <input
              id="class-coach"
              type="text"
              value={form.coachName}
              onChange={e => setField('coachName', e.target.value)}
              placeholder="استاد شایان"
              className="field"
            />
          </div>

          <div>
            <label className="class-form__label" htmlFor="class-location">مکان و سالن برگزاری:</label>
            <input
              id="class-location"
              type="text"
              value={form.location}
              onChange={e => setField('location', e.target.value)}
              placeholder="سالن شماره ۱ کراس‌فیت"
              className="field"
            />
          </div>
        </div>

        <div>
          <label className="class-form__label" htmlFor="class-schedule">زمان و روزهای برگزاری:</label>
          <input
            id="class-schedule"
            type="text"
            value={form.schedule}
            onChange={e => setField('schedule', e.target.value)}
            placeholder="۱۸:۳۰ الی ۲۰:۰۰ • روزهای زوج"
            className="field"
          />
        </div>

        <div className="class-form__grid">
          <div>
            <label className="class-form__label" htmlFor="class-capacity">ظرفیت کل سالن (نفر):</label>
            <input
              id="class-capacity"
              type="number"
              min="1"
              max="100"
              inputMode="numeric"
              value={form.capacity}
              onChange={e => setField('capacity', Number(e.target.value) || 1)}
              className="field class-form__number"
            />
          </div>

          <div>
            <label className="class-form__label" htmlFor="class-sessions">جلسات کل ترم:</label>
            <input
              id="class-sessions"
              type="number"
              min="1"
              max="100"
              inputMode="numeric"
              value={form.plannedSessions}
              onChange={e => setField('plannedSessions', Number(e.target.value) || 12)}
              className="field class-form__number"
            />
          </div>
        </div>
      </form>
    </SheetShell>
  )
}