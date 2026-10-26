import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import {
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
} from '../../../../lib/supplements/supplement-catalog.js'

export default function SupplementEditModal({
  isOpen,
  onClose,
  supplement,
  onSave,
  isNew = false,
}) {
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [timing, setTiming] = useState('')
  const [method, setMethod] = useState('')
  const [scheduleDays, setScheduleDays] = useState('everyday') // 'everyday' | 'workout_days' | 'rest_days'
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (supplement) {
      setName(supplement.name || '')
      setDosage(supplement.dosage || supplement.defaultDosage || '')
      setTiming(supplement.timing || supplement.defaultTiming || '')
      setMethod(supplement.method || supplement.defaultMethod || '')
      setScheduleDays(supplement.scheduleDays || 'everyday')
      setNotes(supplement.notes || '')
    } else {
      setName('')
      setDosage('')
      setTiming('')
      setMethod('')
      setScheduleDays('everyday')
      setNotes('')
    }
  }, [supplement, isOpen])

  if (!isOpen) return null

  const handleSave = e => {
    e?.preventDefault()
    if (!name.trim()) return

    onSave({
      ...(supplement || {}),
      name: name.trim(),
      dosage: dosage.trim() || '۱ وعده استاندارد',
      timing: timing.trim() || 'طبق برنامه',
      method: method.trim() || 'همراه با آب',
      scheduleDays,
      notes: notes.trim(),
    })
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-4 sm:p-6 w-full max-w-xl max-h-[92vh] overflow-y-auto space-y-4 text-start font-sans"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Icon name="bolt" size={17} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
                  {isNew ? 'افزودن مکمل به برنامه' : `ویرایش مکمل ${name || 'ورزشی'}`}
                </h3>
                <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                  تنظیم دقیق دوز، زمان مصرف و نحوه مصرف علمی شاگرد
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
            >
              <Icon name="xmark" size={14} />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            {/* 1. نام مکمل */}
            <div className="space-y-1.5">
              <label className="block font-black text-[var(--label)] text-xs">
                نام مکمل <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="نام مکمل را وارد کنید..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* 2. مقدار مصرف */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block font-black text-[var(--label)] text-xs">
                  مقدار مصرف
                </label>
                <span className="text-[10.5px] text-[var(--label-3)]">
                  انتخاب سریع یا تایپ دستی:
                </span>
              </div>
              <input
                type="text"
                value={dosage}
                onChange={e => setDosage(e.target.value)}
                placeholder="مقدار مصرف مکمل را وارد کنید..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors font-mono"
              />

              {/* Dosage Quick Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none snap-x">
                {QUICK_DOSAGE_PRESETS.slice(0, 6).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDosage(preset)}
                    className="shrink-0 snap-start px-2.5 py-1 rounded-lg text-[10.5px] font-bold bg-[var(--surface-2)] hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 border border-[var(--sep)] transition-all cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. زمان مصرف */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block font-black text-[var(--label)] text-xs">
                  زمان مصرف
                </label>
                <span className="text-[10.5px] text-[var(--label-3)]">
                  زمان‌بندی بیولوژیک:
                </span>
              </div>
              <input
                type="text"
                value={timing}
                onChange={e => setTiming(e.target.value)}
                placeholder="زمان مصرف مکمل را وارد کنید..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
              />

              {/* Timing Quick Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none snap-x">
                {QUICK_TIMING_PRESETS.slice(0, 6).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTiming(preset)}
                    className="shrink-0 snap-start px-2.5 py-1 rounded-lg text-[10.5px] font-bold bg-[var(--surface-2)] hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 border border-[var(--sep)] transition-all cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. نحوه مصرف */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block font-black text-[var(--label)] text-xs">
                  نحوه مصرف
                </label>
                <span className="text-[10.5px] text-[var(--label-3)]">
                  دستورالعمل جذب:
                </span>
              </div>
              <input
                type="text"
                value={method}
                onChange={e => setMethod(e.target.value)}
                placeholder="نحوه مصرف مکمل را وارد کنید..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
              />

              {/* Method Quick Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none snap-x">
                {QUICK_METHOD_PRESETS.slice(0, 4).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMethod(preset)}
                    className="shrink-0 snap-start px-2.5 py-1 rounded-lg text-[10.5px] font-bold bg-[var(--surface-2)] hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 border border-[var(--sep)] transition-all cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. روزهای مصرف */}
            <div className="space-y-1.5">
              <label className="block font-black text-[var(--label)] text-xs">
                تواتر و روزهای مصرف
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'everyday', label: 'همه روزها (روزانه)' },
                  { id: 'workout_days', label: 'فقط روزهای تمرین' },
                  { id: 'rest_days', label: 'فقط روزهای استراحت' },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScheduleDays(item.id)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer text-center ${
                      scheduleDays === item.id
                        ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300 shadow-2xs font-black'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6. یادداشت مربی (اختیاری) */}
            <div className="space-y-1.5">
              <label className="block font-black text-[var(--label)] text-xs">
                یادداشت یا هشدار اختصاصی مربی (اختیاری)
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="مثلاً: همراه با آزمایش دوره‌ای کبد یا عدم تداخل با دارو..."
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
              >
                انصراف
              </button>

              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Icon name="check" size={13} />
                <span>ذخیره مکمل</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
