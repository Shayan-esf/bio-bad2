import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { useStore } from '../../../../store/core/useStore.js'
import { api } from '../../../../lib/api/api.js'
import { CHALLENGE_CATEGORIES } from '../../../../lib/challenges/challenges-model.js'

export default function CoachChallengeCreatorModal({ onClose, onCreated }) {
  const user = useStore(s => s.user)
  const S = useStore(s => s.S)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('workout_count')
  const [targetValue, setTargetValue] = useState('12')
  const [targetUnit, setTargetUnit] = useState('جلسه')
  const [exerciseName, setExerciseName] = useState('')
  const [durationDays, setDurationDays] = useState('30')
  const [rewardPoints, setRewardPoints] = useState('350')
  const [badgeTitle, setBadgeTitle] = useState('انضباط طلایی')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleCategoryChange = newCat => {
    setCategory(newCat)
    if (newCat === 'weight_loss') {
      setTargetValue('3')
      setTargetUnit('کیلوگرم')
      setBadgeTitle('ستاره چربی‌سوزی')
    } else if (newCat === 'workout_count') {
      setTargetValue('16')
      setTargetUnit('جلسه')
      setBadgeTitle('ورزشکار خستگی‌ناپذیر')
    } else if (newCat === 'pr_record') {
      setTargetValue('10')
      setTargetUnit('کیلوگرم')
      setExerciseName('پرس سینه با هالتر')
      setBadgeTitle('تایتان رکورد')
    } else if (newCat === 'streak') {
      setTargetValue('21')
      setTargetUnit('روز')
      setBadgeTitle('انضباط فولادین')
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim()) {
      setErrorMsg('عنوان چالش الزامی است.')
      return
    }

    try {
      setLoading(true)
      setErrorMsg('')
      const coachId = user?.coachId || 'c_1'
      const coachName = user?.name || 'مربی اختصاصی'

      await api('/api/coach/challenges', {
        method: 'POST',
        body: JSON.stringify({
          coachId,
          coachName,
          title: title.trim(),
          description: description.trim(),
          category,
          targetValue: Number(targetValue) || 10,
          targetUnit,
          exerciseName: category === 'pr_record' ? exerciseName : null,
          durationDays: Number(durationDays) || 30,
          rewardPoints: Number(rewardPoints) || 300,
          badgeTitle: badgeTitle.trim(),
          traineeIds: ['tr_1', 'u_1', 'guest'],
        }),
      })

      if (onCreated) onCreated()
    } catch {
      setErrorMsg('خطا در ثبت چالش جدید.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg overflow-hidden rounded-[26px] bg-[var(--surface)] border border-[var(--border)] shadow-2xl flex flex-col max-h-[90vh]"
        dir="rtl"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent border-b border-indigo-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">⭐</span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-[var(--label)]">
                تعریف چالش اختصاصی مربی برای شاگردان
              </h2>
              <p className="text-[11px] text-[var(--label-2)] mt-0.5">
                این چالش با برچسب مربی در صفحه شاگردان نمایش داده می‌شود
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-[var(--label)] hover:opacity-80"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold text-center">
              {errorMsg}
            </div>
          )}

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-black text-[var(--label)] mb-2">
              جنس و نوع هدف چالش
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(CHALLENGE_CATEGORIES).map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`p-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition-all ${
                    category === cat.id
                      ? 'bg-indigo-500/15 border-indigo-500 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500'
                      : 'bg-[var(--surface-sunken)] border-[var(--border)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  <Icon name={cat.icon} size={14} />
                  <span>{cat.labelFa}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-black text-[var(--label)] mb-1">
              عنوان چالش
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="مثلاً: چالش ۲۰ روزه انفجار حجم سینه و بازو"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] font-bold focus:border-[var(--accent)] outline-hidden transition-all text-start"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-black text-[var(--label)] mb-1">
              توضیحات و راهنمای شاگردان
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="نکات تکنیکی، نحوه ثبت و توصیه‌های مربی..."
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] focus:border-[var(--accent)] outline-hidden transition-all text-start"
            />
          </div>

          {/* Target Value & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-[var(--label)] mb-1">
                هدف عددی
              </label>
              <input
                type="number"
                step="any"
                value={targetValue}
                onChange={e => setTargetValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs font-bold text-[var(--label)] focus:border-[var(--accent)] outline-hidden transition-all text-start"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-[var(--label)] mb-1">
                واحد اندازه‌گیری
              </label>
              <input
                type="text"
                value={targetUnit}
                onChange={e => setTargetUnit(e.target.value)}
                placeholder="جلسه / کیلوگرم / روز"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] font-bold focus:border-[var(--accent)] outline-hidden transition-all text-start"
                required
              />
            </div>
          </div>

          {/* If PR category, prompt for exercise name */}
          {category === 'pr_record' && (
            <div>
              <label className="block text-xs font-black text-[var(--label)] mb-1">
                نام حرکت مدنظر جهت ارتقای رکورد
              </label>
              <input
                type="text"
                value={exerciseName}
                onChange={e => setExerciseName(e.target.value)}
                placeholder="مثلاً: پرس سینه با هالتر / ددلیفت رومانیایی"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] font-bold focus:border-[var(--accent)] outline-hidden transition-all text-start"
              />
            </div>
          )}

          {/* Duration & Reward */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-[var(--label)] mb-1">
                مهلت (روز)
              </label>
              <select
                value={durationDays}
                onChange={e => setDurationDays(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs font-bold text-[var(--label)] focus:border-[var(--accent)] outline-hidden transition-all"
              >
                <option value="7">۷ روزه (هفتگی)</option>
                <option value="14">۱۴ روزه (دو هفته‌ای)</option>
                <option value="21">۲۱ روزه (تثبیت عادت)</option>
                <option value="30">۳۰ روزه (ماهانه)</option>
                <option value="45">۴۵ روزه</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-[var(--label)] mb-1">
                نشان افتخاری اهدایی
              </label>
              <input
                type="text"
                value={badgeTitle}
                onChange={e => setBadgeTitle(e.target.value)}
                placeholder="مثلاً: قهرمان هایپرتروفی"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] font-bold focus:border-[var(--accent)] outline-hidden transition-all text-start"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'در حال انتشار چالش...' : 'انتشار چالش برای شاگردان'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
