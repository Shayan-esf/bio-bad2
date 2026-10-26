import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { getCategoryMeta, formatRemainingDays } from '../../../lib/challenges/challenges-model.js'
import { api } from '../../../lib/api/api.js'

export default function ChallengeDetailModal({ challenge, onClose, onRefresh, user }) {
  const [valInput, setValInput] = useState('')
  const [noteInput, setNoteInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [activeTab, setActiveTab] = useState('details') // 'details' | 'log' | 'history'

  if (!challenge) return null
  const meta = getCategoryMeta(challenge.category)
  const isCoach = challenge.creatorType === 'coach'
  const isJoined = challenge.isJoined || Boolean(challenge.myProgress)
  const myProg = challenge.myProgress || { progressPct: 0, currentVal: 0, history: [] }

  const handleJoin = async () => {
    try {
      setLoading(true)
      await api('/api/challenges/join', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: challenge.id,
          userId: user?.id || 'guest',
          userName: user?.name || 'ورزشکار بیوپاد',
        }),
      })
      if (onRefresh) onRefresh()
    } catch (err) {
      setErrorMsg('خطا در پیوستن به چالش')
    } finally {
      setLoading(false)
    }
  }

  const handleLeave = async () => {
    if (!window.confirm('آیا از انصراف از این چالش مطمئن هستید؟ پیشرفت شما ذخیره نخواهد شد.')) return
    try {
      setLoading(true)
      await api('/api/challenges/leave', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: challenge.id,
          userId: user?.id || 'guest',
        }),
      })
      if (onRefresh) onRefresh()
      onClose()
    } catch {
      setErrorMsg('خطا در انصراف')
    } finally {
      setLoading(false)
    }
  }

  const handleLog = async e => {
    e.preventDefault()
    const numeric = parseFloat(valInput)
    if (!numeric || numeric <= 0) {
      setErrorMsg('لطفاً مقدار عددی معتبری وارد کنید')
      return
    }

    try {
      setLoading(true)
      setErrorMsg('')
      await api('/api/challenges/log', {
        method: 'POST',
        body: JSON.stringify({
          challengeId: challenge.id,
          userId: user?.id || 'guest',
          userName: user?.name || 'ورزشکار بیوپاد',
          val: numeric,
          note: noteInput,
          mode: challenge.category === 'weight_loss' ? 'set' : 'increment',
        }),
      })
      setValInput('')
      setNoteInput('')
      if (onRefresh) onRefresh()
      setActiveTab('details')
    } catch (err) {
      setErrorMsg('خطا در ثبت لاگ')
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
        {/* Header Ribbon */}
        <div className={`p-4 sm:p-5 bg-gradient-to-br ${meta.gradient} border-b ${meta.border} relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center text-[var(--label)] hover:opacity-80 transition-opacity"
            aria-label="بستن"
          >
            <Icon name="xmark" size={16} />
          </button>

          <div className="flex items-center gap-2 mb-2">
            {isCoach ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                <Icon name="whistle" size={12} />
                <span>چالش مربی</span>
                {challenge.coachName && <span className="opacity-80">({challenge.coachName})</span>}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                <Icon name="trophy" size={12} />
                <span>چالش سراسری بیوپاد</span>
              </span>
            )}
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${meta.bgBadge}`}>
              {meta.labelFa}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-black text-[var(--label)] leading-snug">
            {challenge.title}
          </h2>
          <p className="text-[12px] text-[var(--label-2)] mt-1 line-clamp-2">
            {challenge.description}
          </p>

          <div className="flex items-center gap-4 mt-3 text-[11px] font-medium text-[var(--label-2)]">
            <span className="flex items-center gap-1">
              <Icon name="clock" size={13} />
              {formatRemainingDays(challenge.endDate)}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="star" size={13} className="text-amber-500" />
              {toPersianDigits(challenge.rewardPoints || 250)} امتیاز بیوپاد
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center border-b border-[var(--border)] px-4 bg-[var(--surface-sunken)]/50">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-2.5 px-3 text-xs font-black transition-all border-b-2 ${
              activeTab === 'details'
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            مشخصات و پیشرفت
          </button>
          {isJoined && (
            <button
              onClick={() => setActiveTab('log')}
              className={`py-2.5 px-3 text-xs font-black transition-all border-b-2 ${
                activeTab === 'log'
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              ثبت پیشرفت امروز
            </button>
          )}
          {isJoined && myProg.history?.length > 0 && (
            <button
              onClick={() => setActiveTab('history')}
              className={`py-2.5 px-3 text-xs font-black transition-all border-b-2 ${
                activeTab === 'history'
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              سوابق ثبت‌شده ({toPersianDigits(myProg.history.length)})
            </button>
          )}
        </div>

        {/* Tab Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold text-center">
              {errorMsg}
            </div>
          )}

          {activeTab === 'details' && (
            <>
              {/* Progress Card */}
              {isJoined ? (
                <div className="p-4 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--border)]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-extrabold text-[var(--label)]">میزان پیشرفت شما</span>
                    <span className="font-black text-[var(--accent)]">
                      {toPersianDigits(myProg.progressPct || 0)}٪
                    </span>
                  </div>
                  <div className="h-3 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                      style={{ width: `${Math.min(100, myProg.progressPct || 0)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2.5 text-[11px] text-[var(--label-2)]">
                    <span>
                      مقدار فعلی: <strong className="text-[var(--label)]">{toPersianDigits(myProg.currentVal || 0)}</strong> {challenge.targetUnit}
                    </span>
                    <span>
                      هدف چالش: <strong className="text-[var(--label)]">{toPersianDigits(challenge.targetValue)}</strong> {challenge.targetUnit}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    شما هنوز در این چالش عضو نشده‌اید. برای ثبت پیشرفت و رقابت در جدول رده‌بندی ملحق شوید!
                  </p>
                  <button
                    onClick={handleJoin}
                    disabled={loading}
                    className="mt-3 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-black text-xs shadow-md transition-all active:scale-95"
                  >
                    {loading ? 'در حال عضویت...' : 'پیوستن به چالش'}
                  </button>
                </div>
              )}

              {/* Coach / Creator Info */}
              {isCoach && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-indigo-500/5 border border-indigo-500/20">
                  {challenge.coachPhoto ? (
                    <img
                      src={challenge.coachPhoto}
                      alt={challenge.coachName}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-indigo-500/30"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-indigo-500/20 text-indigo-600 flex items-center justify-center font-black">
                      🏋️
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] text-indigo-700 dark:text-indigo-300 font-bold">
                      طراحی و نظارت توسط مربی
                    </div>
                    <div className="text-xs font-black text-[var(--label)] truncate">
                      {challenge.coachName}
                    </div>
                    <div className="text-[10.5px] text-[var(--label-2)] mt-0.5">
                      پیشرفت شما در این چالش برای مربی نمایش داده می‌شود.
                    </div>
                  </div>
                </div>
              )}

              {/* Target & Rules */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-sunken)]/60">
                  <span className="text-[var(--label-2)]">مدت زمان چالش:</span>
                  <span className="font-bold text-[var(--label)]">{toPersianDigits(challenge.durationDays || 30)} روز</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-sunken)]/60">
                  <span className="text-[var(--label-2)]">نشان افتخاری اهدایی:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    🏆 {challenge.badgeTitle || 'قهرمان چالش'}
                  </span>
                </div>
                {challenge.exerciseName && (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-sunken)]/60">
                    <span className="text-[var(--label-2)]">حرکت هدف رکورد:</span>
                    <span className="font-bold text-purple-600 dark:text-purple-400">{challenge.exerciseName}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'log' && (
            <form onSubmit={handleLog} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-[var(--label)] mb-1.5">
                  مقدار افزوده یا جدید ({challenge.targetUnit})
                </label>
                <input
                  type="number"
                  step="any"
                  value={valInput}
                  onChange={e => setValInput(e.target.value)}
                  placeholder={`مثلاً ${challenge.category === 'streak' ? '۱' : '۲.۵'}`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-sm font-bold text-[var(--label)] focus:border-[var(--accent)] outline-hidden transition-all text-start"
                  autoFocus
                />
                <span className="text-[10.5px] text-[var(--label-2)] block mt-1">
                  {challenge.category === 'weight_loss'
                    ? 'وزن جدید فعلی خود را وارد نمایید.'
                    : `مقدار را برحسب ${challenge.targetUnit} وارد کنید تا به پیشرفت اضافه گردد.`}
                </span>
              </div>

              <div>
                <label className="block text-xs font-black text-[var(--label)] mb-1.5">
                  یادداشت یا احساس شما (اختیاری)
                </label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={e => setNoteInput(e.target.value)}
                  placeholder="مثلاً: جلسه پرانرژی با ست‌های سنگین..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--label)] focus:border-[var(--accent)] outline-hidden transition-all text-start"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-black text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? 'در حال ثبت...' : 'ثبت قطعی در کارنامه چالش'}
              </button>
            </form>
          )}

          {activeTab === 'history' && (
            <div className="space-y-2">
              {(myProg.history || []).map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-sunken)]/70 border border-[var(--border)] text-xs"
                >
                  <div>
                    <div className="font-bold text-[var(--label)]">
                      +{toPersianDigits(h.val)} {challenge.targetUnit}
                    </div>
                    {h.note && (
                      <div className="text-[10px] text-[var(--label-2)] mt-0.5">
                        {h.note}
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] text-[var(--label-2)]">
                    {h.date ? new Date(h.date).toLocaleDateString('fa-IR') : 'امروز'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-sunken)]/40 flex items-center justify-between gap-3">
          {isJoined ? (
            <button
              onClick={handleLeave}
              disabled={loading}
              className="text-[11px] text-red-600 dark:text-red-400 font-bold hover:underline"
            >
              انصراف از چالش
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--label)] hover:bg-[var(--surface-sunken)] transition-colors"
          >
            بستن
          </button>
        </div>
      </motion.div>
    </div>
  )
}
