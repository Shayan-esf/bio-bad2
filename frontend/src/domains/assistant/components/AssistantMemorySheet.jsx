import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

const ENV_OPTIONS = [
  { id: 'gym', labelFa: 'باشگاه', labelEn: 'Gym' },
  { id: 'home', labelFa: 'خانه', labelEn: 'Home' },
  { id: 'hybrid', labelFa: 'ترکیبی', labelEn: 'Hybrid' },
]

const STYLE_OPTIONS = [
  { id: 'step_by_step', labelFa: 'مرحله‌به‌مرحله', labelEn: 'Step-by-step' },
  { id: 'concise', labelFa: 'مختصر', labelEn: 'Concise' },
  { id: 'detailed', labelFa: 'تحلیلی و کامل', labelEn: 'Detailed' },
]

const EMPTY_MEMORY = {
  trainingEnv: null,
  preferredStyle: null,
  sessionMinutes: '',
  equipmentText: '',
  injuriesText: '',
  dietaryText: '',
  goalsNote: '',
}

export function AssistantMemorySheet({ open, onClose, isFa = true }) {
  const [form, setForm] = useState(EMPTY_MEMORY)
  const [status, setStatus] = useState('idle') // idle | loading | saving | saved | auth | error

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setStatus('loading')
    fetch('/api/assistant/memory')
      .then(async res => {
        if (res.status === 401) {
          if (!cancelled) setStatus('auth')
          return
        }
        const data = await res.json()
        const m = data?.memory || {}
        if (!cancelled) {
          setForm({
            trainingEnv: m.trainingEnv || null,
            preferredStyle: m.preferredStyle || null,
            sessionMinutes: m.sessionMinutes ? String(m.sessionMinutes) : '',
            equipmentText: Array.isArray(m.equipment) ? m.equipment.join(', ') : '',
            injuriesText: Array.isArray(m.injuries) ? m.injuries.join(', ') : '',
            dietaryText: Array.isArray(m.dietaryNotes) ? m.dietaryNotes.join(', ') : '',
            goalsNote: m.goalsNote || '',
          })
          setStatus('idle')
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => { cancelled = true }
  }, [open])

  if (!open) return null

  const splitList = raw =>
    String(raw || '').split(/[,،]/).map(s => s.trim()).filter(Boolean)

  const handleSave = async () => {
    setStatus('saving')
    try {
      const minutes = Number(form.sessionMinutes)
      const res = await fetch('/api/assistant/memory', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          trainingEnv: form.trainingEnv,
          preferredStyle: form.preferredStyle,
          sessionMinutes: Number.isFinite(minutes) && minutes >= 10 ? Math.round(minutes) : null,
          equipment: splitList(form.equipmentText),
          injuries: splitList(form.injuriesText),
          dietaryNotes: splitList(form.dietaryText),
          goalsNote: form.goalsNote.trim() || null,
        }),
      })
      if (res.status === 401) { setStatus('auth'); return }
      if (!res.ok) { setStatus('error'); return }
      setStatus('saved')
      setTimeout(() => onClose?.(), 650)
    } catch {
      setStatus('error')
    }
  }

  const handleClear = async () => {
    setStatus('saving')
    try {
      const res = await fetch('/api/assistant/memory', { method: 'DELETE' })
      if (!res.ok) { setStatus('error'); return }
      setForm(EMPTY_MEMORY)
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-xs sm:items-center" onClick={onClose}>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-black/[0.08] bg-white p-4 shadow-2xl dark:border-white/[0.1] dark:bg-[#151621]"
      >
        <header className="mb-3 flex items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5 dark:border-white/[0.08]">
          <div>
            <h2 className="text-sm font-black text-[var(--label)]">
              {isFa ? 'حافظه و ترجیحات دستیار' : 'Assistant memory'}
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa ? 'نکاتی که دستیار در پاسخ‌های بعدی در نظر می‌گیرد.' : 'Preferences kept across conversations.'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-xl hover:bg-black/[0.05] dark:hover:bg-white/[0.08]">
            <Icon name="close" style={{ fontSize: 15 }} />
          </button>
        </header>

        {status === 'auth' ? (
          <p className="py-6 text-center text-xs text-[var(--label-2)]">
            {isFa ? 'برای مشاهده و ویرایش حافظه دستیار وارد حساب کاربری خود شوید.' : 'Sign in to manage assistant memory.'}
          </p>
        ) : status === 'loading' ? (
          <p className="py-6 text-center text-xs text-[var(--label-2)]">
            {isFa ? 'در حال بارگذاری…' : 'Loading…'}
          </p>
        ) : (
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'محیط تمرین' : 'Environment'}</label>
              <div className="flex gap-1.5">
                {ENV_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, trainingEnv: f.trainingEnv === opt.id ? null : opt.id }))}
                    className={`flex-1 rounded-xl border px-2 py-1.5 font-bold ${
                      form.trainingEnv === opt.id
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-black/[0.08] bg-black/[0.02] text-[var(--label-2)] dark:border-white/[0.1] dark:bg-white/[0.04]'
                    }`}
                  >
                    {isFa ? opt.labelFa : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'سبک پاسخ‌دهی' : 'Reply style'}</label>
              <div className="flex gap-1.5">
                {STYLE_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, preferredStyle: f.preferredStyle === opt.id ? null : opt.id }))}
                    className={`flex-1 rounded-xl border px-2 py-1.5 font-bold ${
                      form.preferredStyle === opt.id
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-black/[0.08] bg-black/[0.02] text-[var(--label-2)] dark:border-white/[0.1] dark:bg-white/[0.04]'
                    }`}
                  >
                    {isFa ? opt.labelFa : opt.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'مدت جلسه (دقیقه)' : 'Session (min)'}</span>
                <input
                  type="number"
                  min={10}
                  max={240}
                  value={form.sessionMinutes}
                  onChange={e => setForm(f => ({ ...f, sessionMinutes: e.target.value }))}
                  className="w-full rounded-xl border border-black/[0.1] bg-transparent px-2.5 py-1.5 outline-none focus:border-blue-500 dark:border-white/[0.12]"
                  placeholder="45"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'تجهیزات (با ویرگول)' : 'Equipment'}</span>
                <input
                  type="text"
                  value={form.equipmentText}
                  onChange={e => setForm(f => ({ ...f, equipmentText: e.target.value }))}
                  className="w-full rounded-xl border border-black/[0.1] bg-transparent px-2.5 py-1.5 outline-none focus:border-blue-500 dark:border-white/[0.12]"
                  placeholder={isFa ? 'دمبل، کش' : 'dumbbell, band'}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'محدودیت یا آسیب مفصلی' : 'Joint limitations'}</span>
              <input
                type="text"
                value={form.injuriesText}
                onChange={e => setForm(f => ({ ...f, injuriesText: e.target.value }))}
                className="w-full rounded-xl border border-black/[0.1] bg-transparent px-2.5 py-1.5 outline-none focus:border-blue-500 dark:border-white/[0.12]"
                placeholder={isFa ? 'lower_back, knee' : 'lower_back, knee'}
              />
            </label>

            <label className="block">
              <span className="mb-1 block font-bold text-[var(--label-2)]">{isFa ? 'یادداشت هدف یا رژیم' : 'Goal / dietary note'}</span>
              <input
                type="text"
                value={form.goalsNote}
                onChange={e => setForm(f => ({ ...f, goalsNote: e.target.value }))}
                className="w-full rounded-xl border border-black/[0.1] bg-transparent px-2.5 py-1.5 outline-none focus:border-blue-500 dark:border-white/[0.12]"
                placeholder={isFa ? 'مثلاً افزایش حجم بالاتنه' : 'e.g. build upper body'}
              />
            </label>

            {status === 'error' && (
              <p className="text-[11px] font-bold text-rose-600">{isFa ? 'ذخیره انجام نشد. دوباره تلاش کنید.' : 'Could not save. Try again.'}</p>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={handleClear}
                disabled={status === 'saving'}
                className="rounded-xl px-3 py-2 font-bold text-rose-600 hover:bg-rose-500/10 disabled:opacity-50"
              >
                {isFa ? 'پاک کردن حافظه' : 'Clear'}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={status === 'saving'}
                className="rounded-xl bg-blue-600 px-4 py-2 font-black text-white shadow-xs hover:bg-blue-500 disabled:opacity-50"
              >
                {status === 'saved' ? (isFa ? 'ذخیره شد ✓' : 'Saved ✓') : (isFa ? 'ذخیره ترجیحات' : 'Save')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
