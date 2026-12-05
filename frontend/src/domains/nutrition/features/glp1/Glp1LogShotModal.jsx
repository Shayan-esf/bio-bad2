import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { isoOf } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { GLP1_DRUGS, INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import Glp1BodySiteSvg from './Glp1BodySiteSvg.jsx'

export default function Glp1LogShotModal({ isOpen, onClose, onSave, lastSite = null, currentDoseMg = null, drugId = 'semaglutide', drugName, shot, plannedFor, injections = [] }) {
  const [selectedDrug, setSelectedDrug] = useState(shot?.drugId || drugId || 'semaglutide')
  const [dose, setDose] = useState(shot?.doseMg ?? currentDoseMg)
  const [site, setSite] = useState(shot?.site || (lastSite === 'abdomen_right' ? 'abdomen_left' : 'abdomen_right'))
  const [date, setDate] = useState(() => {
    const now = shot ? new Date(shot.date) : new Date()
    return `${isoOf(now)}T${now.toTimeString().slice(0, 5)}`
  })
  const [note, setNote] = useState(shot?.note || '')
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  if (!isOpen) return null

  const activeDrug = GLP1_DRUGS[selectedDrug] || GLP1_DRUGS.semaglutide
  const isRepeatSite = Boolean(lastSite && site === lastSite)
  const loggedAt = new Date(date)
  const validDate = Number.isFinite(loggedAt.getTime()) && loggedAt <= new Date()
  const slot = selectedDrug === drugId ? plannedFor : null
  const duplicate = injections.some(item => (!shot || item.id !== shot.id)
    && (!item.drugId || item.drugId === selectedDrug)
    && ((slot && item.plannedFor === slot) || Math.floor(Date.parse(item.date) / 60000) === Math.floor(+loggedAt / 60000)))
  const canSave = validDate && Number(dose) > 0 && !duplicate

  const handleSave = () => {
    if (!canSave) return
    onSave?.({ id: shot?.id, plannedFor: slot, drugId: selectedDrug, doseMg: Number(dose), site, date: loggedAt.toISOString(), note: note.trim() })
    onClose?.()
  }

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4" dir="rtl" onClick={event => { if (event.target === event.currentTarget) onClose?.() }}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={event => { if (event.key === 'Escape') onClose?.() }} className="flex max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl sm:max-h-[min(90dvh,780px)] sm:max-w-lg sm:rounded-3xl sm:border sm:border-(--sep)">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-(--sep) px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="cross" size={19} /></span><div className="min-w-0"><h2 id={titleId} className="m-0 text-base font-black">{shot ? 'ویرایش تزریق' : 'ثبت تزریق'}</h2><p className="m-0 mt-0.5 text-[11px] text-(--label-2)">اطلاعات تزریق انجام‌شده</p></div></div>
          <button type="button" onClick={onClose} autoFocus aria-label="بستن" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--surface-2) text-(--label-2) hover:text-(--label)"><Icon name="x" size={16} /></button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="rounded-2xl bg-blue-500/[0.07] px-3 py-3"><span className="block text-[11px] text-(--label-2)">داروی انتخاب‌شده در تنظیمات</span><strong className="mt-1 block text-sm text-(--label)">{drugName || activeDrug.brandFa.split(' / ')[0]} <span className="text-[11px] font-normal text-(--label-2)">· {activeDrug.type === 'weekly' ? 'هفتگی' : 'روزانه'}</span></strong></div>

          <fieldset className="m-0 border-0 p-0"><legend className="mb-2 text-xs font-bold text-(--label)">دوز تزریق <span className="font-normal text-(--label-2)">({activeDrug.unit})</span></legend><div className="grid grid-cols-5 gap-1.5">{activeDrug.dosesMg.map(value => <button key={value} type="button" aria-pressed={Number(dose) === value} onClick={() => setDose(value)} className={`min-h-11 rounded-xl border px-1 text-xs font-bold tabular-nums transition-colors ${Number(dose) === value ? 'border-blue-600 bg-blue-600 text-white' : 'border-(--sep) bg-(--surface-2) text-(--label)'}`}>{toPersianDigits(value)}</button>)}</div>{drugName && <label className="mt-3 block text-xs text-(--label-2)">دوز دیگر ({activeDrug.unit})<input type="number" min="0.01" step="any" inputMode="decimal" value={dose ?? ''} onChange={event => setDose(event.target.value)} className="mt-1 min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-(--label)" /></label>}{!dose && <p className="mb-0 mt-2 text-[11px] text-(--label-2)">دوز تزریق انجام‌شده را انتخاب کنید.</p>}</fieldset>

          <fieldset className="m-0 border-0 p-0"><legend className="mb-2 text-xs font-bold text-(--label)">محل تزریق</legend><div className="grid grid-cols-2 gap-2">{INJECTION_SITES.map(option => <button key={option.id} type="button" aria-pressed={site === option.id} onClick={() => setSite(option.id)} className={`flex min-h-11 items-center justify-between gap-1 rounded-xl border px-3 text-right text-xs transition-colors ${site === option.id ? 'border-blue-600 bg-blue-500/10 font-bold text-blue-700 dark:text-blue-300' : 'border-(--sep) bg-(--surface-2) text-(--label-2)'}`}><span>{option.labelFa}</span>{lastSite === option.id && <span className="shrink-0 text-[10px] text-amber-700 dark:text-amber-400">قبلی</span>}</button>)}</div><details className="mt-2 rounded-xl border border-(--sep)"><summary className="cursor-pointer px-3 py-2.5 text-xs font-semibold text-blue-700 dark:text-blue-300">انتخاب روی نقشهٔ بدن</summary><div className="px-2 pb-2"><Glp1BodySiteSvg selectedSite={site} lastSite={lastSite} onSelectSite={setSite} /></div></details>{isRepeatSite && <p className="mb-0 mt-2 rounded-xl bg-amber-500/10 p-2.5 text-[11px] leading-5 text-amber-800 dark:text-amber-300">این محل در تزریق قبلی استفاده شده است. محل تزریق را طبق راهنمای درمان خود بررسی کنید.</p>}</fieldset>

          <div><label className="mb-2 block text-xs font-bold text-(--label)">تاریخ و زمان تزریق</label><PersianDateField withTime aria-label="تاریخ و زمان تزریق" value={date} onChange={event => setDate(event.target.value)} className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs text-(--label)" />{duplicate && <p role="alert" className="mb-0 mt-2 text-xs text-rose-600">این تزریق قبلاً ثبت شده است.</p>}{slot && <p className="mb-0 mt-2 text-[11px] text-(--label-2)">این تزریق به نوبت برنامه‌ریزی‌شده وصل می‌شود.</p>}{!validDate && date && <p role="alert" className="mb-0 mt-2 text-xs text-rose-600">زمان باید معتبر و در گذشته یا اکنون باشد.</p>}</div>
          <label className="block text-xs font-bold text-(--label)">یادداشت <span className="font-normal text-(--label-2)">(اختیاری)</span><input value={note} onChange={event => setNote(event.target.value)} maxLength={500} placeholder="مثلاً واکنش یا توضیح کوتاه" className="mt-2 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-sm font-normal text-(--label)" /></label>
        </div>

        <footer className="shrink-0 border-t border-(--sep) bg-(--surface-1) px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4"><button type="button" onClick={handleSave} disabled={!canSave} className="min-h-12 w-full rounded-xl bg-blue-700 px-4 text-sm font-black text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{shot ? 'ذخیرهٔ تغییرات' : 'ثبت تزریق'}</button></footer>
      </div>
    </div>,
    document.body,
  )
}
