import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { profileOf } from '../../../../lib/profile/profile-model.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { vibrate } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'
import {
  getRoutineBankCatalog,
  savePlanToRoutineBank,
  applyTrialPlanToStore,
} from '../../../../lib/workout/trial-plan.js'
import TrialProgramPreviewModal from './TrialProgramPreviewModal.jsx'

export default function RoutineBankSheet({ close }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const pushState = useStore(s => s.pushState)
  const toast = useUI(s => s.toast)

  const isFa = baseLang(getLang()) === 'fa'
  const profile = useMemo(() => profileOf(S, user), [S, user])
  const catalog = useMemo(() => getRoutineBankCatalog(profile, S), [profile, S])

  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPlanForPreview, setSelectedPlanForPreview] = useState(null)
  const [loadingKey, setLoadingKey] = useState(null)

  // Categories definition
  const categories = [
    { id: 'all', label: 'همه برنامه‌ها', count: catalog.length },
    { id: 'splits', label: 'اسپلیت و روزها', count: catalog.filter(c => c.category === 'splits').length },
    { id: 'equipment', label: 'محیط و تجهیزات', count: catalog.filter(c => c.category === 'equipment').length },
    { id: 'goals', label: 'اهداف و مفاصل', count: catalog.filter(c => c.category === 'goals').length },
  ]

  // Filtered catalog
  const filteredItems = useMemo(() => {
    let list = catalog
    if (activeCategory !== 'all') {
      list = list.filter(item => item.category === activeCategory)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter(
        item =>
          item.planTitleFa.toLowerCase().includes(q) ||
          item.planSubtitleFa.toLowerCase().includes(q) ||
          item.badgeFa.toLowerCase().includes(q)
      )
    }
    // Sort recommended items to top
    return [...list].sort((a, b) => (b.isRecommended ? 1 : 0) - (a.isRecommended ? 1 : 0))
  }, [catalog, activeCategory, searchQuery])

  // 1-click import and schedule activation
  const handleApplyPlan = async item => {
    try {
      setLoadingKey(`apply_${item.key}`)
      vibrate?.(30)
      const success = applyTrialPlanToStore(update, item.plan, toast, isFa)
      if (success && user) {
        try {
          await pushState()
        } catch {}
      }
      close?.()
    } finally {
      setLoadingKey(null)
    }
  }

  // Save to routine bank without overriding calendar
  const handleSaveToBank = async item => {
    try {
      setLoadingKey(`save_${item.key}`)
      vibrate?.(25)
      const success = savePlanToRoutineBank(update, item.plan, toast, isFa)
      if (success && user) {
        try {
          await pushState()
        } catch {}
      }
    } finally {
      setLoadingKey(null)
    }
  }

  return (
    <div className="flex flex-col h-full max-h-[90vh] bg-[var(--surface-1)] text-start select-none" dir="rtl">
      {/* Header */}
      <header className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 flex items-start justify-between gap-3 bg-[var(--surface-card)]">
        <div>
          <div className="flex items-center gap-1.5 mb-1 text-[#0284C7] dark:text-sky-400 font-bold text-xs">
            <Icon name="dumbbell" style={{ fontSize: 13 }} />
            <span>بانک برنامه‌های استاندارد بیو پاد</span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0 leading-tight">
            کاوش و انتخاب برنامه تمرینی
          </h2>
          <p className="text-xs text-[var(--label-2)] m-0 mt-1">
            برنامه‌های آماده براساس تعداد روز، تجهیزات، اهداف قدرتی یا محافظت از مفاصل.
          </p>
        </div>

        <button
          type="button"
          onClick={() => close?.()}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center font-bold text-sm cursor-pointer transition-colors shrink-0"
          aria-label="بستن"
        >
          ✕
        </button>
      </header>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 p-3 overflow-x-auto no-scrollbar border-b border-black/5 dark:border-white/5 bg-[var(--surface-1)] shrink-0">
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeCategory === cat.id
                ? 'bg-[#0284C7] text-white shadow-xs'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <span>{cat.label}</span>
            <span className="text-[10px] opacity-80 font-mono">({toPersianDigits(cat.count)})</span>
          </button>
        ))}
      </div>

      {/* Search Input Bar */}
      <div className="px-3 sm:px-4 pt-2 pb-1 shrink-0">
        <div className="relative flex items-center">
          <Icon
            name="magnifyingGlass"
            style={{ fontSize: 13 }}
            className="absolute right-3 text-[var(--label-3)] pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="جستجو در برنامه‌ها (مثلاً: آرنولد، دمبل، ۵×۵، زانو...)"
            className="w-full h-9 pr-9 pl-8 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] border border-black/5 dark:border-white/5 focus:outline-hidden focus:ring-1 focus:ring-[#0284C7]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute left-2.5 w-5 h-5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center text-[10px] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Catalog List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
        {filteredItems.map(item => {
          const isApplying = loadingKey === `apply_${item.key}`
          const isSaving = loadingKey === `save_${item.key}`

          return (
            <section
              key={item.key}
              className={`p-4 rounded-2xl border transition-all text-start relative overflow-hidden ${
                item.isRecommended
                  ? 'bg-gradient-to-br from-[#0284C7]/12 via-[var(--surface-card)] to-[var(--surface-card)] border-[#0284C7]/30 shadow-xs'
                  : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 shadow-2xs'
              }`}
            >
              {/* Header Badges */}
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300">
                    <Icon name={item.icon || 'dumbbell'} style={{ fontSize: 11 }} />
                    <span>{item.badgeFa}</span>
                  </span>
                  {item.isRecommended && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                      <Icon name="sparkles" style={{ fontSize: 10 }} />
                      <span>پیشنهاد متناسب با وضعیت شما</span>
                    </span>
                  )}
                </div>

                <div className="text-[11px] font-semibold text-[var(--label-3)]">
                  ~{toPersianDigits(item.estimatedMinutesPerSession)} دقیقه / جلسه
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 mb-1 leading-snug">
                {item.planTitleFa}
              </h3>
              <p className="text-xs text-[var(--label-2)] m-0 mb-3 leading-relaxed">
                {item.planSubtitleFa}
              </p>

              {/* Routines Tags Preview */}
              <div className="flex items-center gap-1.5 flex-wrap mb-3.5">
                {item.plan.routines.map((r, rIdx) => (
                  <span
                    key={r.id || rIdx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] font-medium bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5"
                  >
                    <span>{r.name}</span>
                    <span className="text-[9.5px] opacity-60">({toPersianDigits(r.ex?.length || 0)} حرکت)</span>
                  </span>
                ))}
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  disabled={isApplying || isSaving}
                  onClick={() => handleApplyPlan(item)}
                  className="flex-1 h-9 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Icon name="bolt" style={{ fontSize: 13 }} />
                  <span>{isApplying ? 'در حال فعال‌سازی...' : 'فعال‌سازی در تقویم هفتگی'}</span>
                </button>

                <button
                  type="button"
                  disabled={isApplying || isSaving}
                  onClick={() => handleSaveToBank(item)}
                  className="h-9 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[#0284C7] dark:text-sky-400 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                  title="ذخیره این روتین‌ها در بانک برنامه‌های شما بدون تغییر تقویم فعلی"
                >
                  <Icon name="plusCircle" style={{ fontSize: 13 }} />
                  <span>{isSaving ? 'در حال افزودن...' : 'افزودن به بانک برنامه‌ها'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedPlanForPreview({
                      title: item.planTitleFa,
                      goalLabel: item.badgeFa,
                      daysCount: item.daysPerWeek,
                      sessionMinutes: item.estimatedMinutesPerSession,
                      routines: item.plan.routines,
                      rawPlan: item.plan,
                    })
                  }
                  className="h-9 px-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Icon name="list" style={{ fontSize: 12 }} />
                  <span>حرکات</span>
                </button>
              </div>
            </section>
          )
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-8 text-[var(--label-3)] text-xs">
            برنامه‌ای با این مشخصات یافت نشد.
          </div>
        )}
      </div>

      {/* Routine & Exercise Preview Modal */}
      {selectedPlanForPreview && (
        <TrialProgramPreviewModal
          isOpen={Boolean(selectedPlanForPreview)}
          onClose={() => setSelectedPlanForPreview(null)}
          summary={selectedPlanForPreview}
          onImport={() => {
            handleApplyPlan({ key: 'previewed', plan: selectedPlanForPreview.rawPlan })
            setSelectedPlanForPreview(null)
          }}
          onSaveToBank={() => {
            handleSaveToBank({ key: 'previewed', plan: selectedPlanForPreview.rawPlan })
            setSelectedPlanForPreview(null)
          }}
          isFa={isFa}
        />
      )}
    </div>
  )
}
