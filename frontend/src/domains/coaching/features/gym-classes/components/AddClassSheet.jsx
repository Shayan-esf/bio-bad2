import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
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

const EASE = [0.22, 1, 0.36, 1]
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'
const LABEL =
  'mb-1.5 flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label-2)]'

export default function AddClassSheet({ onCreate, onClose }) {
  const reduce = useReducedMotion()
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
          <Button variant="primary" type="submit" form="class-create-form" className="!text-[12.5px]">
            ثبت و ذخیره سانس
          </Button>
        </>
      }
    >
      <form id="class-create-form" onSubmit={submit} className="flex flex-col gap-3.5">
        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-[var(--label-3)]">
            <Icon name="sparkles" size={13} className="text-[var(--amber)]" />
            <span>الگوهای پیش‌فرض و سریع:</span>
          </span>

          <div className="dossier-rail gap-1.5 pb-0.5" role="group" aria-label="الگوهای آماده سانس">
            {CLASS_PRESETS.map((preset, idx) => (
              <motion.button
                key={preset.title}
                type="button"
                onClick={() => applyPreset(preset)}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduce ? 0 : 0.2,
                  ease: EASE,
                  delay: reduce ? 0 : Math.min(idx, 8) * 0.035,
                }}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-black text-[var(--label-2)] transition-colors hover:border-[var(--amber)]/40 hover:text-[var(--label)] active:bg-[var(--surface-3)] ${FOCUS_RING}`}
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[var(--amber)]/15 text-[var(--amber)]">
                  <Icon name="plus" size={11} />
                </span>
                <span>{preset.title.split('(')[0].trim()}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <label className={LABEL} htmlFor="class-title">
            <Icon name="dumbbell" size={13} className="text-[var(--label-3)]" />
            <span>عنوان کلاس یا سانس:</span>
          </label>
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

        <div className="grid gap-3 min-[420px]:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="class-coach">
              <Icon name="person" size={13} className="text-[var(--label-3)]" />
              <span>مربی مسئول دوره:</span>
            </label>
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
            <label className={LABEL} htmlFor="class-location">
              <Icon name="pin" size={13} className="text-[var(--label-3)]" />
              <span>مکان و سالن برگزاری:</span>
            </label>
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
          <label className={LABEL} htmlFor="class-schedule">
            <Icon name="clock" size={13} className="text-[var(--amber)]" />
            <span>زمان و روزهای برگزاری:</span>
          </label>
          <input
            id="class-schedule"
            type="text"
            value={form.schedule}
            onChange={e => setField('schedule', e.target.value)}
            placeholder="۱۸:۳۰ الی ۲۰:۰۰ • روزهای زوج"
            className="field"
          />
        </div>

        <div className="grid gap-3 min-[420px]:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="class-capacity">
              <Icon name="person" size={13} className="text-[var(--label-3)]" />
              <span>ظرفیت کل سالن (نفر):</span>
            </label>
            <input
              id="class-capacity"
              type="number"
              min="1"
              max="100"
              inputMode="numeric"
              value={form.capacity}
              onChange={e => setField('capacity', Number(e.target.value) || 1)}
              className="field tabular-nums"
            />
          </div>

          <div>
            <label className={LABEL} htmlFor="class-sessions">
              <Icon name="list" size={13} className="text-[var(--label-3)]" />
              <span>جلسات کل ترم:</span>
            </label>
            <input
              id="class-sessions"
              type="number"
              min="1"
              max="100"
              inputMode="numeric"
              value={form.plannedSessions}
              onChange={e => setField('plannedSessions', Number(e.target.value) || 12)}
              className="field tabular-nums"
            />
          </div>
        </div>

        <p className="m-0 flex items-start gap-1.5 rounded-xl bg-[var(--surface-2)] px-2.5 py-2 text-[10.5px] font-semibold leading-5 text-[var(--label-3)]">
          <Icon name="info" size={13} className="mt-0.5 shrink-0 text-[var(--amber)]" />
          <span>
            پس از ثبت، سانس در فهرست کلاس‌ها فعال می‌شود و امکان ثبت‌نام شاگردان، ثبت حضور و غیاب و کسر جلسات ترم فراهم است.
          </span>
        </p>
      </form>
    </SheetShell>
  )
}