import React from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SPECIALTY_OPTIONS,
  toggleCappedChoice,
  isChoiceLocked,
} from '@shared/lib/profile/profile-model.js'

export default function QuestionnaireStepSpecialty({
  specialties,
  setSpecialties,
  specialtyOther,
  setSpecialtyOther,
  error,
}) {
  return (
    <motion.div
      key="step-1"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div>
        <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
          تخصص شما چیست؟
        </h1>
        <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
          نقش و حوزه‌های فعالیت خود را انتخاب کنید؛ چند مورد با هم هم مجاز است، اما نه همه. می‌توانید هیچ‌کدام را هم انتخاب نکنید.
        </p>
        {specialties.length > 0 && (
          <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-black text-[#0284C7]">
            <Icon name="check" style={{ fontSize: 11 }} />
            {toPersianDigits(specialties.length)} مورد انتخاب شده
          </span>
        )}
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        {SPECIALTY_OPTIONS.map(opt => {
          const isSelected = specialties.includes(opt.id)
          const isLocked = isChoiceLocked(specialties, opt.id, SPECIALTY_OPTIONS.length)
          const toggle = () => {
            if (isLocked) return
            setSpecialties(toggleCappedChoice(specialties, opt.id, SPECIALTY_OPTIONS.length))
          }
          return (
            <div
              key={opt.id}
              role="button"
              tabIndex={0}
              aria-disabled={isLocked}
              onClick={toggle}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggle()
                }
              }}
              className={`p-3.5 rounded-2xl border transition-all text-start flex items-center justify-between gap-3 select-none ${
                isLocked
                  ? 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 opacity-45 cursor-not-allowed'
                  : isSelected
                  ? 'bg-[#0284C7]/10 border-[#0284C7] ring-1 ring-[#0284C7] shadow-sm cursor-pointer'
                  : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] border-black/5 dark:border-white/5 cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 16 }} />
                </div>
                <div className="min-w-0">
                  <div className={`text-[13px] font-black truncate ${isSelected ? 'text-[#0284C7]' : 'text-[var(--label)]'}`}>
                    {opt.labelFa}
                  </div>
                  <div className="text-[10.5px] text-[var(--label-3)] font-mono mt-0.5 truncate" dir="ltr">
                    {opt.labelEn}
                  </div>
                </div>
              </div>

              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                    : 'border-black/20 dark:border-white/20'
                }`}
              >
                {isSelected && <Icon name="check" style={{ fontSize: 11 }} />}
              </div>
            </div>
          )
        })}
      </div>

      {/* Other Specialty Input */}
      {specialties.includes('other') && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/10 dark:border-white/10"
        >
          <label className="block text-[11.5px] font-extrabold text-[var(--label-2)] mb-1.5">
            عنوان تخصص یا نقش خود را وارد کنید:
          </label>
          <input
            type="text"
            value={specialtyOther}
            onChange={e => setSpecialtyOther(e.target.value)}
            placeholder="مثال: روانشناس ورزشی، ماساژور، آنالیزور..."
            maxLength={40}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-[#0284C7]"
            autoFocus
          />
          {error && <p className="text-[10px] font-bold text-rose-500 mt-1.5">{error}</p>}
        </motion.div>
      )}
    </motion.div>
  )
}
