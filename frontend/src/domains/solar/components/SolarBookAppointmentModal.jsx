import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import React, { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { SheetShell } from '@domains/coaching/index.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import {
  SOLAR_DEVICES,
  getRecommendedSolarMinutes,
  checkIntervalSafety,
} from '../lib/solar-devices.js'

const n = v => toPersianDigits(v)

const DURATION_OPTIONS = [6, 8, 10, 12, 15, 20]
const SPF_OPTIONS = [0, 15, 30, 50]
const UV_OPTIONS = [3, 5, 7, 9]

export default function SolarBookAppointmentModal({
  coachId,
  trainees = [],
  initialDate,
  initialTime = '12:00',
  initialDeviceId = 'device_stand_1',
  initialTraineeId = '',
  onBooked,
  onClose,
  toast,
}) {
  const [selectedTraineeId, setSelectedTraineeId] = useState(initialTraineeId)
  const [searchTrainee, setSearchTrainee] = useState('')
  const [deviceId, setDeviceId] = useState(initialDeviceId)
  const [date, setDate] = useState(initialDate || new Date().toISOString().slice(0, 10))
  const [startTime, setStartTime] = useState(initialTime)
  const [durationMinutes, setDurationMinutes] = useState(12)
  const [spf, setSpf] = useState(30)
  const [uv, setUv] = useState(7)
  const [repeatWeeks, setRepeatWeeks] = useState(1)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const filteredTrainees = useMemo(() => {
    if (!searchTrainee.trim()) return trainees
    const q = searchTrainee.toLowerCase()
    return trainees.filter(t => (t.name || '').toLowerCase().includes(q) || (t.phone || '').includes(q))
  }, [trainees, searchTrainee])

  const selectedTrainee = useMemo(() => {
    return trainees.find(t => t.id === selectedTraineeId) || null
  }, [trainees, selectedTraineeId])

  // Automatically update recommended duration when trainee changes
  const handleSelectTrainee = trainee => {
    setSelectedTraineeId(trainee.id)
    const visitsCount = trainee.solar?.visits?.length || trainee.sessionQuota?.completedSessions || 0
    const recMin = getRecommendedSolarMinutes(visitsCount + 1)
    setDurationMinutes(recMin)
  }

  // Check 48h safety
  const safetyCheck = useMemo(() => {
    if (!selectedTrainee) return { safe: true }
    const lastVisit = selectedTrainee.solar?.visits?.slice(-1)[0]?.d || null
    return checkIntervalSafety(lastVisit, date)
  }, [selectedTrainee, date])

  const handleSubmit = async e => {
    e?.preventDefault()
    if (!selectedTraineeId) {
      setErrorMsg('لطفاً شاگرد مورد نظر را انتخاب کنید.')
      return
    }
    if (!startTime || !date) {
      setErrorMsg('تاریخ و ساعت شروع الزامی است.')
      return
    }

    setSubmitting(true)
    setErrorMsg('')

    const weeks = Number(repeatWeeks) || 1
    try {
      if (weeks > 1) {
        const series = await api('/api/coach/solar/book-series', {
          method: 'POST',
          body: JSON.stringify({
            coachId,
            traineeId: selectedTraineeId,
            startDate: date,
            startTime,
            durationMinutes: Number(durationMinutes),
            deviceId,
            spf: Number(spf),
            uv: Number(uv),
            weeks,
            note: note.trim(),
          }),
        })
        if (series?.ok) {
          const made = series.created?.length || 0
          const dropped = series.skipped?.length || 0
          toast?.(
            dropped
              ? `${n(made)} نوبت هفتگی ثبت شد و ${n(dropped)} تاریخ به دلیل تداخل رد شد.`
              : `${n(made)} نوبت هفتگی برای «${selectedTrainee?.name || 'شاگرد'}» ثبت شد.`
          )
          onBooked?.(series.created)
          onClose?.()
        } else {
          setErrorMsg(series?.error || 'خطا در ثبت سری نوبتها')
        }
        return
      }
      const res = await api('/api/coach/solar/book-appointment', {
        method: 'POST',
        body: JSON.stringify({
          coachId,
          traineeId: selectedTraineeId,
          date,
          startTime,
          durationMinutes: Number(durationMinutes),
          deviceId,
          spf: Number(spf),
          uv: Number(uv),
          note: note.trim(),
        }),
      })

      if (res?.ok) {
        toast?.(`نوبت سولار برای «${selectedTrainee?.name || 'شاگرد'}» در ساعت ${n(startTime)} ثبت گردید.`)
        if (res.intervalWarning) {
          toast?.(res.intervalWarning)
        }
        onBooked?.(res.appointment)
        onClose?.()
      } else {
        setErrorMsg(res?.error || 'خطا در ثبت نوبت')
      }
    } catch (err) {
      setErrorMsg(err.message || 'خطا در برقراری ارتباط با سرور')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SheetShell
      title="ثبت نوبت جدید سولار"
      subtitle="تنظیم سانس، مدت و دستگاه برای شاگرد"
      icon="sun"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-right" dir="rtl">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
            <Icon name="alertTriangle" size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Trainee Picker */}
        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            انتخاب شاگرد <span className="text-amber-500">*</span>
          </label>
          <div className="relative mb-2">
            <input
              type="text"
              value={searchTrainee}
              onChange={e => setSearchTrainee(e.target.value)}
              placeholder="جستجوی نام یا شماره شاگرد..."
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[11.5px] font-medium text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>

          <div className="max-h-36 overflow-y-auto rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-1">
            {filteredTrainees.length === 0 ? (
              <div className="p-3 text-center text-[11px] font-medium text-[var(--label-3)]">
                شاگردی با این مشخصات یافت نشد.
              </div>
            ) : (
              filteredTrainees.map(t => {
                const active = t.id === selectedTraineeId
                const remaining = t.sessionQuota?.remainingSessions ?? 12
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTrainee(t)}
                    className={`flex w-full items-center justify-between rounded-lg p-2 text-right transition-colors ${
                      active
                        ? 'bg-amber-500/15 font-black text-amber-700 dark:text-amber-400'
                        : 'hover:bg-[var(--surface-2)] text-[var(--label)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {(() => {
                        const photo = t.photoUrl || t.avatarUrl || t.photo || (typeof t.avatar === 'string' && (t.avatar.startsWith('data:') || t.avatar.includes('/') || t.avatar.startsWith('http')) ? t.avatar : null)
                        const avatarId = t.avatarId || (!photo && typeof t.avatar === 'string' && !t.avatar.includes('/') ? t.avatar : null)
                        return (
                          <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-lg bg-[var(--surface-3)] text-[10px] font-black">
                            {photo ? (
                              <img src={photo} alt={t.name} className="h-full w-full object-cover" />
                            ) : avatarId ? (
                              <CharacterAvatar id={avatarId} size={28} ring={false} />
                            ) : (
                              t.initials || (t.name || 'ش').slice(0, 2)
                            )}
                          </span>
                        )
                      })()}
                      <span className="text-[12px]">{t.name}</span>
                    </div>
                    <span className="text-[10px] opacity-75">
                      {n(remaining)} جلسه مانده
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Safety Interval Alert */}
        {!safetyCheck.safe && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
            <Icon name="warning" size={16} className="shrink-0" />
            <span>{safetyCheck.message}</span>
          </div>
        )}

        {/* Device Picker */}
        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            انتخاب دستگاه
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SOLAR_DEVICES.map(dev => {
              const active = dev.id === deviceId
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => setDeviceId(dev.id)}
                  className={`flex flex-col rounded-xl border p-2.5 text-right transition-all ${
                    active
                      ? 'border-amber-500 bg-amber-500/10 shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-black text-[var(--label)]">{dev.shortName}</span>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[9px] font-black"
                      style={{ background: `${dev.accent}22`, color: dev.accent }}
                    >
                      {dev.badge}
                    </span>
                  </div>
                  <span className="mt-1 text-[10px] font-medium opacity-75">{dev.lamps}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Date and Time Row */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
              تاریخ نوبت
            </label>
            <PersianDateField
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-[11.5px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
              ساعت شروع
            </label>
            <input
              type="time"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-[11.5px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Duration with sequence recommendation */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-extrabold text-[var(--label-2)]">
              مدت سانس (دقیقه)
            </label>
            {selectedTrainee && (
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                پیشنهاد توالی: {n(getRecommendedSolarMinutes((selectedTrainee.solar?.visits?.length || 0) + 1))} دقیقه
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DURATION_OPTIONS.map(min => {
              const active = min === durationMinutes
              return (
                <button
                  key={min}
                  type="button"
                  onClick={() => setDurationMinutes(min)}
                  className={`min-h-9 min-w-10 rounded-xl border px-3 text-[11.5px] font-black transition-colors ${
                    active
                      ? 'border-amber-500 bg-amber-500 text-stone-950 font-black'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {n(min)} د
                </button>
              )
            })}
          </div>
        </div>

        {/* SPF & UV Options */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
              SPF لوسیون
            </label>
            <div className="flex gap-1">
              {SPF_OPTIONS.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSpf(opt)}
                  className={`flex-1 rounded-lg border py-1.5 text-[10.5px] font-bold ${
                    spf === opt
                      ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {opt === 0 ? 'بدون' : n(opt)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
              شاخص UV
            </label>
            <div className="flex gap-1">
              {UV_OPTIONS.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setUv(opt)}
                  className={`flex-1 rounded-lg border py-1.5 text-[10.5px] font-bold ${
                    uv === opt
                      ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {n(opt)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
            یادداشت نوبت (اختیاری)
          </label>
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="مثلاً: پوشش صورت، شات لوسیون شکلات..."
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[11.5px] font-medium text-[var(--label)] outline-none focus:border-amber-500"
          />
        </div>

        {/* Weekly repeat series */}
        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            تکرار هفتگی (سری نوبت)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 6, 8].map(weeks => {
              const active = repeatWeeks === weeks
              return (
                <button
                  key={weeks}
                  type="button"
                  onClick={() => setRepeatWeeks(weeks)}
                  aria-pressed={active}
                  className={`min-h-9 min-w-12 rounded-xl border px-3 text-[11px] font-black transition-colors ${
                    active
                      ? 'border-amber-500 bg-amber-500 text-stone-950'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {weeks === 1 ? 'بدون تکرار' : `${n(weeks)} هفته`}
                </button>
              )
            })}
          </div>
          {repeatWeeks > 1 && (
            <p className="m-0 mt-1.5 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
              {n(repeatWeeks)} نوبت همساعت بهصورت هفتگی ثبت میشود؛ تاریخهایی که تداخل داشته باشند خودکار رد میگردند.
            </p>
          )}
        </div>

        {/* Actions */}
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
            <span>{submitting ? 'در حال ثبت نوبت...' : 'تایید و ثبت نوبت'}</span>
          </button>
        </div>
      </form>
    </SheetShell>
  )
}
