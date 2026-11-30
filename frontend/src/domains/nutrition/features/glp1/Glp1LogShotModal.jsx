import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { GLP1_DRUGS, INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import Glp1BodySiteSvg from './Glp1BodySiteSvg.jsx'

export default function Glp1LogShotModal({
  isOpen,
  onClose,
  onSave,
  lastSite = null,
  currentDoseMg = 0.5,
  drugId = 'semaglutide',
}) {
  const [selectedDrug, setSelectedDrug] = useState(drugId || 'semaglutide')
  const [dose, setDose] = useState(currentDoseMg || 0.5)
  const [site, setSite] = useState(lastSite === 'abdomen_right' ? 'abdomen_left' : 'abdomen_right')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 16))
  const [note, setNote] = useState('')

  if (!isOpen) return null

  const activeDrug = GLP1_DRUGS[selectedDrug] || GLP1_DRUGS.semaglutide
  const isRepeatSite = lastSite && site === lastSite

  const handleSave = () => {
    onSave?.({
      drugId: selectedDrug,
      doseMg: Number(dose),
      site,
      date: new Date(date).toISOString(),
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
      <div className="w-full max-w-lg bg-(--surface-1) text-(--label) rounded-3xl border border-(--sep) shadow-2xl p-5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-(--sep) mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Icon name="cross" size={18} />
            </div>
            <div>
              <h3 className="font-bold text-base text-(--label)">ثبت تزریق جدید GLP-1</h3>
              <p className="text-[11px] text-(--label-3)">پایش دوز، چرخش موضع و زمان‌بندی فارماکوکینتیک</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-(--label-3) hover:bg-(--surface-2) transition-colors"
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
                  setSelectedDrug(d.id)
                  setDose(d.defaultDoseMg)
                }}
                className={`py-2 px-2 text-xs rounded-xl border text-center transition-all ${
                  selectedDrug === d.id
                    ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold'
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
            <span className="font-mono text-purple-700 dark:text-purple-300 font-bold text-sm">
              {toPersianDigits(dose)} {activeDrug.unit}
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
                    ? 'border-purple-500 bg-purple-600 text-white font-bold'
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
                        ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold'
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
            <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 bg-amber-500/10 p-2 rounded-xl">
              ⚠️ این موضع دقیقاً همان موضع تزریق قبلی است. توصیه می‌شود جهت جلوگیری از ایجاد توده چربی زیرپوستی موضع را تغییر دهید.
            </p>
          )}
        </div>

        {/* Date & Time */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-(--label-2) mb-1.5">
            تاریخ و زمان تزریق:
          </label>
          <input
            type="datetime-local"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-(--surface-2) border border-(--sep) text-xs text-(--label) font-mono"
          />
        </div>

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
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all"
          >
            ثبت تزریق و محاسبه فاز
          </button>
        </div>
      </div>
    </div>
  )
}
