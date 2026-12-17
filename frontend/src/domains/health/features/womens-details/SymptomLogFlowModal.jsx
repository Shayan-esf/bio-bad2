import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  SYMPTOM_GROUPS,
  BLOOD_COLORS,
  CYCLE_PHASES,
  calculateCyclePhase,
  womensAsset
} from '../../lib/womens/womens-model.js'

const BLOOD_HEX = Object.fromEntries(BLOOD_COLORS.map((c) => [c.id, c.hex]))

function lerpHex(hexA, hexB, t) {
  const parse = (h) => {
    const clean = h.replace('#', '')
    const n = parseInt(clean, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const [r1, g1, b1] = parse(hexA)
  const [r2, g2, b2] = parse(hexB)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const b = Math.round(b1 + (b2 - b1) * t)
  return `rgb(${r}, ${g}, ${b})`
}

/**
 * SymptomLogFlowModal («خوداظهاری امروز»)
 * 1:1 port of Delband's `lib/features/womens/flows/symptom_log_flow.dart`
 * (with assistant copy removed).
 */
export default function SymptomLogFlowModal({
  isOpen = false,
  day = 2,
  cycleLength = 28,
  phase = null,
  existingLog = null,
  onSave = () => {},
  onClose = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [answers, setAnswers] = useState({})
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const nextAnswers = {}
    if (existingLog?.answers) {
      for (const [k, vals] of Object.entries(existingLog.answers)) {
        nextAnswers[k] = Array.isArray(vals) ? [...vals] : []
      }
    }
    setAnswers(nextAnswers)
    setNote(existingLog?.note ?? existingLog?.notes ?? '')
  }, [isOpen, existingLog, day])

  if (!isOpen) return null

  const resolvedPhaseKey =
    typeof phase === 'string'
      ? phase
      : phase?.id || calculateCyclePhase(day, cycleLength)
  const phaseObj = CYCLE_PHASES[resolvedPhaseKey] || CYCLE_PHASES.period

  const visibleGroups = SYMPTOM_GROUPS.filter(
    (g) => !g.periodOnly || resolvedPhaseKey === 'period' || (answers.bleeding?.length ?? 0) > 0
  )

  const handleToggle = (group, optionId) => {
    setAnswers((prev) => {
      const current = prev[group.id] || []
      if (!group.multi) {
        return {
          ...prev,
          [group.id]: current.includes(optionId) ? [] : [optionId]
        }
      }
      if (optionId === 'none') {
        return {
          ...prev,
          [group.id]: current.includes('none') ? [] : ['none']
        }
      }
      const filtered = current.filter((x) => x !== 'none')
      const updated = filtered.includes(optionId)
        ? filtered.filter((x) => x !== optionId)
        : [...filtered, optionId]
      return {
        ...prev,
        [group.id]: updated
      }
    })
  }

  const isSelected = (groupId, optionId) => Boolean(answers[groupId]?.includes(optionId))
  const totalCount = Object.values(answers).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0)
  const canSave = totalCount > 0 || note.trim().length > 0

  const handleSave = () => {
    if (!canSave) return
    const cleaned = {}
    for (const [k, vals] of Object.entries(answers)) {
      if (Array.isArray(vals) && vals.length > 0) cleaned[k] = vals
    }
    onSave({
      id: existingLog?.id || `log_${Date.now()}`,
      day,
      date: existingLog?.date || 'امروز',
      answers: cleaned,
      note: note.trim(),
      symptomCount: totalCount
    })
    onClose()
  }

  return (
    <AnimatePresence>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22 }}
          className="w-full max-w-[440px] bg-[#F7F7F7] dark:bg-slate-950 rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-start"
        >
          {/* AppBar matching Delband _LogAppBar */}
          <div className="h-[60px] px-3 bg-white dark:bg-slate-900 border-b border-black/[0.05] dark:border-white/10 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label={isFa ? 'بازگشت' : 'Back'}
              className="w-10 h-10 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <img
                src={womensAsset('back-arrow.svg')}
                alt=""
                className="w-[22px] h-[22px] dark:invert"
              />
            </button>

            <div className="flex-1 text-center">
              <h3 className="text-[14px] font-extrabold text-[#0A090A] dark:text-white m-0 leading-tight">
                {isFa ? 'خوداظهاری امروز' : "Today's Self-Report"}
              </h3>
              <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
                {isFa
                  ? `روز ${toPersianDigits(day)} • فاز ${phaseObj.name}`
                  : `Day ${day} • ${phaseObj.titleEn}`}
              </span>
            </div>

            <div className="w-10 shrink-0" />
          </div>

          {/* Scrollable Delband Form Cards */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {visibleGroups.map((group) => (
              <div
                key={group.id}
                className="rounded-[22px] bg-white dark:bg-slate-900 p-4 border border-black/[0.03] dark:border-white/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-extrabold text-[#0A090A] dark:text-white">
                    {group.title}
                  </span>
                  {group.multi && (
                    <span className="text-[9px] font-medium text-[#777677] dark:text-slate-400">
                      {isFa ? 'چندتایی' : 'Multi'}
                    </span>
                  )}
                </div>

                {group.hint && (
                  <p className="text-[9.5px] leading-[1.7] text-[#777677] dark:text-slate-400 mt-1 mb-0">
                    {group.hint}
                  </p>
                )}

                <div className="mt-3">
                  {group.style === 'icons' ? (
                    <BleedingIconRow
                      group={group}
                      isSelected={(id) => isSelected(group.id, id)}
                      onToggle={(id) => handleToggle(group, id)}
                    />
                  ) : group.style === 'swatches' ? (
                    <BloodSwatchRow
                      group={group}
                      isSelected={(id) => isSelected(group.id, id)}
                      onToggle={(id) => handleToggle(group, id)}
                    />
                  ) : group.style === 'scale' || group.scale ? (
                    <ScaleStepRow
                      group={group}
                      isSelected={(id) => isSelected(group.id, id)}
                      onToggle={(id) => handleToggle(group, id)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {group.options.map((opt) => {
                        const sel = isSelected(group.id, opt.id)
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleToggle(group, opt.id)}
                            className={`px-3.5 py-2.5 rounded-[14px] text-[11.5px] transition-all cursor-pointer active:scale-95 ${
                              sel
                                ? 'bg-[#0A090A] text-white dark:bg-white dark:text-[#0A090A] font-extrabold'
                                : 'bg-[#F7F7F7] dark:bg-slate-800 text-[#0A090A] dark:text-slate-200 font-medium'
                            }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Free-text Note Block (non-AI phrasing) */}
            <div className="rounded-[22px] bg-white dark:bg-slate-900 p-4 border border-black/[0.03] dark:border-white/5">
              <span className="text-[12.5px] font-extrabold text-[#0A090A] dark:text-white block">
                {isFa ? 'یادداشت آزاد' : 'Personal Note'}
              </span>
              <p className="text-[10px] leading-[1.8] text-[#777677] dark:text-slate-400 mt-1 mb-3">
                {isFa
                  ? 'هرچه به ذهنت می‌رسد بنویس تا در کنار داده‌های پایشگر ثبت بماند.'
                  : 'Write any personal notes to keep alongside your cycle data.'}
              </p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isFa ? 'مثلاً: عصر سردرد گرفتم، احتمالاً کم‌آبی.' : 'e.g., Afternoon headache, probably dehydrated.'}
                rows={3}
                className="w-full rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/70 border border-transparent focus:border-[#FF7F8F] p-3.5 text-[12px] leading-[1.8] text-[#0A090A] dark:text-white placeholder:text-[#9C9B9C] focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Sticky Bottom Save Bar */}
          <div className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-[#EDEDED] dark:border-white/10 shrink-0">
            <button
              type="button"
              disabled={!canSave}
              onClick={handleSave}
              className={`w-full h-[50px] rounded-[16px] text-[13.5px] font-extrabold transition-all ${
                canSave
                  ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] cursor-pointer active:scale-[0.99]'
                  : 'bg-[#DFDFDF] dark:bg-slate-800 text-[#7F7E7F] cursor-not-allowed'
              }`}
            >
              {totalCount === 0
                ? isFa
                  ? 'یک مورد انتخاب کن'
                  : 'Select at least one'
                : isFa
                ? `ثبت ${toPersianDigits(totalCount)} مورد برای امروز`
                : `Save ${totalCount} items for today`}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

function BleedingIconRow({ group, isSelected, onToggle }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {group.options.map((opt, idx) => {
        const sel = isSelected(opt.id)
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            className="flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
          >
            <div
              className={`w-full h-[56px] rounded-[18px] flex items-center justify-center transition-all ${
                sel
                  ? 'bg-[#FF4D6D] text-white'
                  : 'bg-[#F7F7F7] dark:bg-slate-800 text-[#FF4D6D]'
              }`}
            >
              <Icon name="droplet" size={15 + idx * 3.5} />
            </div>
            <span
              className={`text-[9.5px] ${
                sel ? 'font-extrabold text-[#FF4D6D]' : 'font-medium text-[#777677] dark:text-slate-400'
              }`}
            >
              {opt.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function BloodSwatchRow({ group, isSelected, onToggle }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {group.options.map((opt) => {
        const sel = isSelected(opt.id)
        const hex = BLOOD_HEX[opt.id] || '#FF3366'
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            className="flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
          >
            <div
              className="w-full h-[56px] rounded-[18px] bg-[#F7F7F7] dark:bg-slate-800 flex items-center justify-center transition-all"
              style={{ border: `2px solid ${sel ? hex : 'transparent'}` }}
            >
              <span
                className="w-[26px] h-[26px] rounded-full transition-transform"
                style={{
                  backgroundColor: hex,
                  transform: sel ? 'scale(1.12)' : 'scale(1)'
                }}
              />
            </div>
            <span
              className={`text-[9.5px] ${
                sel ? 'font-extrabold text-[#0A090A] dark:text-white' : 'font-medium text-[#777677] dark:text-slate-400'
              }`}
            >
              {opt.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function ScaleStepRow({ group, isSelected, onToggle }) {
  const selectedIndex = group.options.findIndex((o) => isSelected(o.id))
  const len = group.options.length
  const colorFor = (idx) => {
    const ratio = len <= 1 ? 0 : idx / (len - 1)
    return group.id === 'pain'
      ? lerpHex('#10B981', '#FF4D6D', ratio)
      : lerpHex('#FF4D6D', '#10B981', ratio)
  }

  return (
    <div>
      <div className="flex items-end gap-1.5">
        {group.options.map((opt, idx) => {
          const active = selectedIndex >= 0 && idx <= selectedIndex
          const isPicked = idx === selectedIndex
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onToggle(opt.id)}
              className="flex-1 rounded-[9px] flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              style={{
                height: 26 + idx * 6,
                backgroundColor: active ? colorFor(idx) : 'var(--surface-2, #F7F7F7)'
              }}
              aria-label={opt.label}
            >
              {isPicked && <Icon name="check" size={14} className="text-white" />}
            </button>
          )
        })}
      </div>
      <div
        className="text-center text-[11px] font-extrabold mt-2 transition-colors"
        style={{ color: selectedIndex < 0 ? '#777677' : colorFor(selectedIndex) }}
      >
        {selectedIndex < 0 ? 'یکی را انتخاب کن' : group.options[selectedIndex].label}
      </div>
    </div>
  )
}
