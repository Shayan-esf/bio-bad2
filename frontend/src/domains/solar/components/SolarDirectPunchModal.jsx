import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { SheetShell } from '@domains/coaching/index.js'
import { SOLAR_DEVICES } from '../lib/solar-devices.js'
import { SOLAR_SKIN_TONES } from '../lib/solar-model.js'

const n = v => toPersianDigits(v)

export default function SolarDirectPunchModal({
  coachId,
  trainees = [],
  onPunched,
  onClose,
  toast,
}) {
  const [traineeId, setTraineeId] = useState('')
  const [deviceId, setDeviceId] = useState('device_stand_1')
  const [minutes, setMinutes] = useState(12)
  const [spf, setSpf] = useState(30)
  const [uv, setUv] = useState(7)
  const [skin, setSkin] = useState(3)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const selectedTrainee = trainees.find(t => t.id === traineeId)

  const handleSubmit = async e => {
    e?.preventDefault()
    if (!traineeId) {
      toast?.('لطفاً شاگرد را انتخاب کنید.')
      return
    }

    setSubmitting(true)
    try {
      const res = await api('/api/coach/solar/direct-punch', {
        method: 'POST',
        body: JSON.stringify({
          coachId,
          traineeId,
          minutes: Number(minutes),
          deviceId,
          spf: Number(spf),
          uv: Number(uv),
          skin: Number(skin),
          note: note.trim(),
        }),
      })

      if (res?.ok) {
        toast?.(`جلسه سولار آزاد «${selectedTrainee?.name || 'شاگرد'}» ثبت و سهمیه کسر شد.`)
        onPunched?.(res.appointment)
        onClose?.()
      } else {
        toast?.(res?.error || 'خطا در ثبت جلسه')
      }
    } catch (err) {
      toast?.(err.message || 'خطا در برقراری ارتباط')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SheetShell
      title="ثبت حضور آزاد (پانچ مستقیم)"
      subtitle="ثبت فوری جلسه سولار بدون نوبت قبلی"
      icon="bolt"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-right" dir="rtl">
        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            انتخاب شاگرد
          </label>
          <select
            value={traineeId}
            onChange={e => setTraineeId(e.target.value)}
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none"
          >
            <option value="">-- انتخاب از لیست شاگردان --</option>
            {trainees.map(t => (
              <option key={t.id} value={t.id}>
                {t.name} (مانده: {n(t.sessionQuota?.remainingSessions ?? 12)} جلسه)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            دستگاه
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SOLAR_DEVICES.map(dev => (
              <button
                key={dev.id}
                type="button"
                onClick={() => setDeviceId(dev.id)}
                className={`flex flex-col rounded-xl border p-2 text-right transition-all ${
                  deviceId === dev.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                <span className="text-[11.5px] font-black text-[var(--label)]">{dev.shortName}</span>
                <span className="mt-0.5 text-[9.5px] opacity-75">{dev.lamps}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            مدت جلسه (دقیقه)
          </label>
          <div className="flex gap-1.5">
            {[6, 8, 10, 12, 15, 20].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                className={`flex-1 rounded-xl border py-2 text-[11px] font-black transition-colors ${
                  minutes === m
                    ? 'border-amber-500 bg-amber-500 text-stone-950 font-black'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {n(m)} د
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            وضعیت رنگ پوست
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {SOLAR_SKIN_TONES.map(tone => (
              <button
                key={tone.value}
                type="button"
                onClick={() => setSkin(tone.value)}
                className={`flex flex-col items-center justify-center rounded-xl border p-1.5 text-center ${
                  skin === tone.value
                    ? 'border-amber-500 bg-amber-500/15'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full mb-1" style={{ background: tone.color }} />
                <span className="text-[9.5px] font-black text-[var(--label)]">{tone.labelFa}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
            یادداشت جلسه
          </label>
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="مثلاً: مراجعه بدون رزرو، لوسیون SPF 30"
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[11.5px] font-medium text-[var(--label)] outline-none"
          />
        </div>

        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] py-2.5 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-[12px] font-black text-stone-950 transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name={submitting ? 'repeat' : 'check'} size={15} className={submitting ? 'animate-spin' : ''} />
            <span>{submitting ? 'در حال ثبت...' : 'ثبت قطعی و کسر جلسه'}</span>
          </button>
        </div>
      </form>
    </SheetShell>
  )
}
