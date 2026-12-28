import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PlanImportModal from '@domains/plan/components/PlanImportModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import { getActiveDietPlan } from '@domains/nutrition/lib/diet/diet-service.js'
import { Segmented } from '@shared/ui/controls.jsx'
import { scheduleModeOf, chooseFixedWeek } from '@domains/workout/lib/rotation.js'

// Sub-features & Components
import RoutineManagementSection from '@domains/plan/features/routine-management/RoutineManagementSection.jsx'
import WeeklyScheduleSection from '@domains/plan/features/weekly-schedule/WeeklyScheduleSection.jsx'
// موقتاً غیرفعال شده (درخواست کاربر) — برای فعال‌سازی، این import را از کامنت خارج کنید
// import PlanRoutineUpdateNudgeCard from '@domains/plan/components/PlanRoutineUpdateNudgeCard.jsx'
import { PlanPromoSlider } from '@domains/plan/index.js'
import PlanStatsBar from '@domains/plan/components/PlanStatsBar.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { NutritionTodayCard } from '@domains/today/index.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'

export const PLAN_VIEW_KEY = 'gym_plan_view'
const readView = () => {
  try {
    const search = window.location.search || (window.location.hash.includes('?') ? window.location.hash.slice(window.location.hash.indexOf('?')) : '')
    const params = new URLSearchParams(search)
    const v = params.get('view')
    if (v === 'schedule' || v === 'routines') return v
    return localStorage.getItem(PLAN_VIEW_KEY) === 'routines' ? 'routines' : 'schedule'
  } catch {
    return 'schedule'
  }
}

export default function PlanView() {
  const nav = useNavigate()
  const searchParams = new URLSearchParams(
    typeof window !== 'undefined'
      ? (window.location.search || (window.location.hash.includes('?') ? window.location.hash.slice(window.location.hash.indexOf('?')) : ''))
      : ''
  )
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const share = useShareCard()
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [view, setViewState] = useState(readView)
  const setView = v => {
    setViewState(v)
    try { localStorage.setItem(PLAN_VIEW_KEY, v) } catch { }
  }

  const queryView = searchParams.get('view')
  const queryMode = searchParams.get('mode')

  useEffect(() => {
    if (queryView && (queryView === 'schedule' || queryView === 'routines')) {
      setView(queryView)
    }
    if (queryMode === 'week') {
      update(chooseFixedWeek)
      setTimeout(() => {
        const el = document.querySelector('.plan-mode') || document.querySelector('.plan-views')
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 150)
    }
  }, [queryView, queryMode, update])

  const mode = scheduleModeOf(S)
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="narrow plan page-sections pb-28">
      {/* Header Row */}
      <PageHeader
        title={t("Plan")}
        icon="dumbbell"
        iconColor="blue"
        showBack={false}
        actions={
          <div className="plan-header-actions inline-flex items-center p-0.5 rounded-2xl bg-[#F7F7F7] dark:bg-[var(--surface-2)] border border-[var(--sep)]">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              onClick={() => setExportModalOpen(true)}
              aria-label={t("Export PDF")}
              title={t("Export official PDF")}
            >
              <IllustratedIcon name="planExportBlue" size={26} />
            </button>
            <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              onClick={() => setImportModalOpen(true)}
              aria-label={t("Smart Plan Import & AI Routine")}
              title={isFa ? 'درون‌ریزی و ساخت برنامه با متن (هوش مصنوعی)' : 'درون‌ریزی برنامه / Import & Build Routine'}
            >
              <IllustratedIcon name="planImportBlue" size={26} />
            </button>
          </div>
        }
      />

      {/* Plan Promotional & Educational Slider — موقتاً کامنت شد (درخواست کاربر)؛ برای نمایش دوباره، خط زیر را از کامنت خارج کنید
      <PlanPromoSlider />
      */}

      {/* Plan Stats Overview */}
      <PlanStatsBar S={S} />

      {/* Routine Update Prompt — موقتاً کامنت شد (درخواست کاربر)؛ برای نمایش دوباره، بلوک زیر را از کامنت خارج کنید
      <PlanRoutineUpdateNudgeCard
        S={S}
        user={user}
        onOpenImport={() => setImportModalOpen(true)}
      />
      */}

  
      {/* Daily Nutrition & Protein Card — moved from Today (gated by addon) */}
      {isAddonActive(S, 'protein_nutrition') && (
        <NutritionTodayCard S={S} todayISO={todayISO()} hideSupplements />
      )}

      {/* Segmented Switcher */}
      <Segmented
        className="plan-views"
        value={view}
        onChange={setView}
        options={[
          { value: 'schedule', label: t("Schedule") },
          { value: 'routines', label: t("Routines") }
        ]}
      />

      {/* Active View Section with Motion Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
        >
          {view === 'routines'
            ? <RoutineManagementSection S={S} update={update} nav={nav} />
            : <WeeklyScheduleSection S={S} update={update} nav={nav} mode={mode} onManageRoutines={() => setView('routines')} />}
        </motion.div>
      </AnimatePresence>

      {importModalOpen && createPortal(
        <PlanImportModal isOpen onClose={() => setImportModalOpen(false)} />,
        document.body
      )}

      <ShareCardStudio {...share.studioProps} />

      {/* Universal Official Plan PDF Export Modal */}
      {exportModalOpen && createPortal(<PlanExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        mode="athlete"
        athlete={user || { name: 'ورزشکار بیوپاد', weightKg: S?.profile?.weight || 75 }}
        routines={S?.routines || []}
        dietPlan={getActiveDietPlan(S, false)}
        nutrition={S?.nutrition}
        supplements={S?.nutrition?.supplements || S?.supplements || []}
        coachName={S?.coach?.name || 'مربی رسمی بیوپاد'}
        gymName="سامانه هوشمند بیوپاد (BioPod Performance)"
      />, document.body)}
    </div>
  )
}

// The undo/delete helpers the route and its tests drive, kept on the page module.
export { deleteRoutineWithUndo, undoDeleteRoutine, takeOutOfLoop, undoTakeOut } from '@domains/plan/index.js'
