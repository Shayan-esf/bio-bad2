import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import React, { useId, useState } from 'react'
import { isoOf } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { GLP1_DRUGS, INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import Glp1BodySiteSvg from './Glp1BodySiteSvg.jsx'

export default function Glp1LogShotModal({
  isOpen,
  onClose,
  onSave,
  lastSite = null,
  currentDoseMg = null,
  drugId = 'semaglutide',
  shot,
  plannedFor,
  injections = [],
}) {
  const [selectedDrug, setSelectedDrug] = useState(shot?.drugId || drugId || 'semaglutide')
  const [dose, setDose] = useState(shot?.doseMg ?? currentDoseMg)
  const [site, setSite] = useState(shot?.site || (lastSite === 'abdomen_right' ? 'abdomen_left' : 'abdomen_right'))
  const [date, setDate] = useState(() => {
    const now = shot ? new Date(shot.date) : new Date()
    return `${isoOf(now)}T${now.toTimeString().slice(0, 5)}`
  })
  const [note, setNote] = useState(shot?.note || '')
  const titleId = useId()

  if (!isOpen) return null

  const activeDrug = GLP1_DRUGS[selectedDrug] || GLP1_DRUGS.semaglutide
  const isRepeatSite = lastSite && site === lastSite
  const loggedAt = new Date(date)
  const validDate = Number.isFinite(loggedAt.getTime()) && loggedAt <= new Date()
  const slot = selectedDrug === drugId ? plannedFor : null
  const duplicate = injections.some(item => (!shot || item.id !== shot.id)
    && (!item.drugId || item.drugId === selectedDrug)
    && ((slot && item.plannedFor === slot) || Math.floor(Date.parse(item.date) / 60000) === Math.floor(+loggedAt / 60000)))
  const canSave = validDate && Number(dose) > 0 && !duplicate

  const handleSave = () => {
    if (!canSave) return
    onSave?.({
      id: shot?.id,
      plannedFor: slot,
      drugId: selectedDrug,
      doseMg: Number(dose),
      site,
      date: loggedAt.toISOString(),
      note: note.trim(),
    })
    onClose?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      dir="rtl"
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId}
        onKeyDown={event => { if (event.key === 'Escape') onClose?.() }}
        className="w-full max-w-lg bg-(--surface-1) text-(--label) rounded-3xl border border-(--sep) shadow-2xl p-4 sm:p-5 max-h-[90dvh] overflow-y-auto overscroll-contain">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-(--sep) mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Icon name="cross" size={18} />
            </div>
            <div>
              <h3 id={titleId} className="font-bold text-base text-(--label)">{shot ? 'ویرایش تزریق' : 'ثبت تزریق جدید GLP-1'}</h3>
              <p className="text-[11px] text-(--label-2)">اطلاعات تزریق انجام‌شده را ثبت کنید.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="بستن"
            className="size-11 shrink-0 rounded-full flex items-center justify-center text-(--label-2) hover:bg-(--surface-2) transition-colors"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Drug Picker */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-(--label-2) mb-1.5">دارو:</label>
          <div className="grid grid-cols-3 gap-2">
            {Object.values(GLP1_DRUGS).map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  if (d.id === selectedDrug) return
                  setSelectedDrug(d.id)
                  setDose(null)
                }}
                className={`py-2 px-2 text-xs rounded-xl border text-center transition-all ${
                  selectedDrug === d.id
                    ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold'
                    : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                }`}
              >
                <div>{d.brandFa.split(' / ')[0]}</div>
                <div className="text-[10px] text-(--label-3)">
                  {d.type === 'weekly' ? 'هفتگی' : 'روزانه'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Dose Stepper */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs font-semibold text-(--label-2) mb-1.5">
            <span>دوز تزریقی ({activeDrug.unit}):</span>
            <span className="font-mono text-blue-700 dark:text-blue-300 font-bold text-sm">
              {dose ? `${toPersianDigits(dose)} ${activeDrug.unit}` : 'دوز ثبت‌شده را انتخاب کنید'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeDrug.dosesMg.map(dVal => (
              <button
                key={dVal}
                type="button"
                onClick={() => setDose(dVal)}
                className={`px-3 py-1.5 text-xs rounded-lg font-mono border transition-all ${
                  dose === dVal
                    ? 'border-blue-500 bg-blue-600 text-white font-bold'
                    : 'border-(--sep) bg-(--surface-2) text-(--label)'
                }`}
              >
                {toPersianDigits(dVal)}
              </button>
            ))}
          </div>
        </div>

        {/* Injection Site & Body Map */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-(--label-2) mb-1.5">
            محل تزریق (چرخش جهت پیشگیری از لیپودیستروفی):
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <Glp1BodySiteSvg selectedSite={site} lastSite={lastSite} onSelectSite={setSite} />
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
              {INJECTION_SITES.map(s => {
                const isSelected = site === s.id
                const isLast = lastSite === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSite(s.id)}
                    className={`py-1.5 px-2.5 text-xs rounded-xl border text-start flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold'
                        : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                    }`}
                  >
                    <span>{s.labelFa}</span>
                    {isLast && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                        قبلی
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          {isRepeatSite && (
            <div className="flex items-start gap-2 text-[11px] text-amber-700 dark:text-amber-400 mt-2 bg-amber-500/10 p-2.5 rounded-xl">
              <Icon name="info" size={14} className="shrink-0 mt-0.5" />
              <p>این موضع دقیقاً همان موضع تزریق قبلی است. توصیه می‌شود جهت جلوگیری از ایجاد توده چربی زیرپوستی موضع را تغییر دهید.</p>
            </div>
          )}
        </div>

        {/* Date & Time */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-(--label-2) mb-1.5">
            تاریخ و زمان تزریق:
          </label>
          <PersianDateField
            withTime
            aria-label="تاریخ و زمان تزریق"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-(--surface-2) border border-(--sep) text-xs text-(--label) font-mono"
          />
          {duplicate && <p role="alert" className="mt-1 text-xs">این تزریق در تاریخچه ثبت شده است.</p>}
          {slot && <p className="mt-1 text-xs text-(--label-2)">زمان واقعی انجام تزریق را وارد کنید.</p>}
          {!validDate && date && <p className="mt-1 text-xs text-(--label-2)">زمان انجام تزریق باید در گذشته یا همین لحظه باشد.</p>}
        </div>

        <label className="mb-4 block text-xs font-semibold text-(--label-2)">
          یادداشت اختیاری
          <input value={note} onChange={event => setNote(event.target.value)} maxLength={500}
            className="mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-(--label)" />
        </label>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-(--sep)">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-(--label-2) hover:text-(--label) transition-colors"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="min-h-11 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition-colors disabled:opacity-50"
          >
            ثبت تزریق و محاسبه فاز
          </button>
        </div>
      </div>
    </div>
  )
}
