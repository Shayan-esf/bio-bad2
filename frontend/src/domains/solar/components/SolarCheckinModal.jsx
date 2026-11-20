import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { SheetShell } from '@domains/coaching/index.js'
import { SOLAR_SKIN_TONES } from '../lib/solar-model.js'

const n = v => toPersianDigits(v)

export default function SolarCheckinModal({
  appointment,
  onCompleted,
  onClose,
  toast,
}) {
  const [actualMinutes, setActualMinutes] = useState(appointment?.durationMinutes || 12)
  const [skinRating, setSkinRating] = useState(3)
  const [submitting, setSubmitting] = useState(false)

  const handleConfirmCheckin = async () => {
    if (!appointment?.id) return
    setSubmitting(true)
    try {
      const res = await api('/api/coach/solar/checkin-appointment', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: appointment.id,
          actualMinutes: Number(actualMinutes),
          skinRating: Number(skinRating),
        }),
      })

      if (res?.ok) {
        toast?.(`جلسه سولار «${appointment.traineeName}» تایید و از سهمیه کسر شد.`)
        onCompleted?.(res.appointment)
        onClose?.()
      } else {
        toast?.(res?.error || 'خطا در ثبت حضور')
      }
    } catch (err) {
      toast?.(err.message || 'خطا در اتصال به سرور')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SheetShell
      title="تایید حضور و انجام جلسه سولار"
      subtitle={`شاگرد: ${appointment?.traineeName || 'شاگرد'}`}
      icon="checkCircle"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4 text-right" dir="rtl">
        <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
          <div className="flex items-center justify-between text-[12px] font-black text-[var(--label)]">
            <span>{appointment?.deviceName || 'دستگاه سولار'}</span>
            <span className="text-amber-600 dark:text-amber-400">ساعت {n(appointment?.startTime)}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-[var(--label-3)]">
            <span>مدت برنامه‌ریزی‌شده: {n(appointment?.durationMinutes)} دقیقه</span>
            <span>•</span>
            <span>SPF {n(appointment?.spf || 30)}</span>
          </div>
          {appointment?.note && (
            <div className="mt-2 text-[10.5px] text-[var(--label-2)]">
              یادداشت: {appointment.note}
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            مدت زمان واقعی جلسه (دقیقه)
          </label>
          <div className="flex gap-2">
            {[6, 8, 10, 12, 15, 20].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setActualMinutes(m)}
                className={`flex-1 rounded-xl border py-2 text-[11px] font-black transition-colors ${
                  actualMinutes === m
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
            ارزیابی وضعیت پوست بعد از جلسه
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {SOLAR_SKIN_TONES.map(tone => {
              const active = tone.value === skinRating
              return (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => setSkinRating(tone.value)}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition-all ${
                    active
                      ? 'border-amber-500 bg-amber-500/15 shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full mb-1"
                    style={{ background: tone.color }}
                  />
                  <span className="text-[10px] font-black text-[var(--label)]">{tone.labelFa}</span>
                </button>
              )
            })}
          </div>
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
            type="button"
            onClick={handleConfirmCheckin}
            disabled={submitting}
            className="flex-2 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-[12px] font-black text-white transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name={submitting ? 'repeat' : 'check'} size={15} className={submitting ? 'animate-spin' : ''} />
            <span>{submitting ? 'در حال ثبت حضور...' : 'تایید حضور و کسر از سهمیه'}</span>
          </button>
        </div>
      </div>
    </SheetShell>
  )
}
