import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  starterPlanSheet, menuSheet, planHasRoutines, exportPlanFile, printWholePlan, importPlanFile
} from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PlanImportModal from '@domains/plan/components/PlanImportModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import { getActiveDietPlan } from '@domains/nutrition/lib/diet/diet-service.js'
import { Segmented } from '@shared/ui/controls.jsx'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import { coachAvailable } from '@domains/coaching/lib/coach/coach.js'
import { scheduleModeOf, chooseFixedWeek } from '@domains/workout/lib/rotation.js'
import { useUI } from '@store/ui/useUI.js'
import PlanExerciseManagerSheet from '@domains/plan/components/PlanExerciseManagerSheet.jsx'

// Sub-features & Components
import RoutineManagementSection from '@domains/plan/features/routine-management/RoutineManagementSection.jsx'
import WeeklyScheduleSection from '@domains/plan/features/weekly-schedule/WeeklyScheduleSection.jsx'
// موقتاً غیرفعال شده (درخواست کاربر) — برای فعال‌سازی، این import را از کامنت خارج کنید
// import PlanRoutineUpdateNudgeCard from '@domains/plan/components/PlanRoutineUpdateNudgeCard.jsx'
import { PlanPromoSlider } from '@domains/plan/index.js'
import { isDevOrAdmin } from '@domains/assistant/lib/ai-models-manager.js'
import PlanStatsBar from '@domains/plan/components/PlanStatsBar.jsx'
import { buildPlanShareCard } from '@domains/plan/lib/plan-share-card.js'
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
  const config = useStore(s => s.config)
  const coachMode = useStore(s => s.coachLocal?.mode)
  const user = useStore(s => s.user)
  const fileRef = useRef(null)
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

  const openExerciseManager = () => {
    useUI.getState().openSheet(close => (
      <PlanExerciseManagerSheet close={close} nav={nav} />
    ))
  }

  const showCoach = coachAvailable(config, user, { demo: DEMO, mobile: MOBILE, coachMode })

  const openMenu = () => {
    const has = planHasRoutines(S)
    menuSheet({
      title: t('Plan'),
      subtitle: has ? null : t('Add an exercise to a routine first. An empty plan has nothing to share.'),
      items: [
        { icon: 'filePdf', label: isFa ? 'خروجی رسمی و PDF' : 'Export PDF & Print', disabled: !has, onClick: () => setExportModalOpen(true) },
        { icon: 'share', label: t('Export plan file'), sub: t('A small file a friend can import into their own openGym. Routines only, none of your workouts or weigh-ins.'), disabled: !has, onClick: exportPlanFile },
        { icon: 'note', label: t('Print / Save as PDF'), disabled: !has, onClick: () => setExportModalOpen(true) },
        { icon: 'download', label: t('Import a plan file'), onClick: () => setImportModalOpen(true) },
        { icon: 'clipboard', label: t('Load starter plan'), onClick: starterPlanSheet },
        showCoach && { icon: 'sparkles', label: t('Coach'), sub: t('Plan design and reviews, from your own training'), onClick: () => nav('/coach') },
      ],
    })
  }
  const pickFile = ev => { const f = ev.target.files[0]; ev.target.value = ''; importPlanFile(f) }

  const mode = scheduleModeOf(S)
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="narrow plan flex flex-col gap-4 pb-20">
      {/* Header Row */}
      <PageHeader
        title={isFa ? 'برنامه تمرینی' : t('Plan')}
        subtitle={isFa
          ? (mode === 'rotation' ? 'روتین‌های شما در یک چرخه پیوسته' : 'زمان‌بندی هفتگی روتین‌ها')
          : (mode === 'rotation' ? 'Your routines in a loop' : 'Your weekly routine')}
        icon="dumbbell"
        iconColor="blue"
        showBack={false}
        actions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="iconbtn text-blue-500 hover:text-blue-600 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 transition-all shadow-2xs"
              onClick={() => setExportModalOpen(true)}
              aria-label={isFa ? 'خروجی رسمی و PDF' : 'Export PDF'}
              title={isFa ? 'خروجی رسمی و دانلود PDF' : 'Export official PDF'}
            >
              <Icon name="filePdf" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={openExerciseManager}
              aria-label={isFa ? 'مدیریت و حذف تمارین' : t('Manage & delete exercises')}
              title={isFa ? 'مدیریت و حذف تمارین' : t('Manage & delete exercises')}
            >
              <Icon name="gear" />
            </button>
            <button
              type="button"
              className="iconbtn text-purple-600 dark:text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/25 transition-all shadow-2xs"
              onClick={() => setImportModalOpen(true)}
              aria-label={isFa ? 'درون‌ریزی و ساخت هوشمند برنامه تمرینی' : 'Smart Plan Import & AI Routine'}
              title={isFa ? 'درون‌ریزی و ساخت برنامه با متن (هوش مصنوعی)' : 'درون‌ریزی برنامه / Import & Build Routine'}
            >
              <Icon name="sparkles" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => share.open(buildPlanShareCard({
                routines: S?.routines || [],
                isFa,
                coachName: S?.coach?.name || '',
              }))}
              aria-label={isFa ? 'کارت اشتراک‌گذاری برنامه تمرینی' : 'Share program card'}
              title={isFa ? 'کارت اشتراک‌گذاری برنامه تمرینی' : 'Share program card'}
            >
              <Icon name="image" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={openMenu}
              aria-label="Plan options"
              title={t('Plan options')}
            >
              <Icon name="share" />
            </button>
          </div>
        }
      />

      <input ref={fileRef} type="file" accept="application/json,.json" onChange={pickFile} hidden />

      {/* Plan Stats Overview */}
      <PlanStatsBar S={S} />

      {/* Plan Promotional & Educational Slider (Coaches, Challenges, Starter Programs) */}
      <PlanPromoSlider />

      {/* Routine Update Prompt — موقتاً کامنت شد (درخواست کاربر)؛ برای نمایش دوباره، بلوک زیر را از کامنت خارج کنید
      <PlanRoutineUpdateNudgeCard
        S={S}
        user={user}
        onOpenImport={() => setImportModalOpen(true)}
      />
      */}

  
      {/* Daily Nutrition & Protein Card — moved from Today (gated by addon) */}
      {isAddonActive(S, 'protein_nutrition') && (
        <NutritionTodayCard S={S} todayISO={todayISO()} />
      )}

      {/* Segmented Switcher */}
      <div className="pt-1">
        <Segmented
          className="plan-views"
          value={view}
          onChange={setView}
          options={[
            { value: 'schedule', label: isFa ? 'زمان‌بندی و چرخه' : t('Schedule') },
            { value: 'routines', label: isFa ? 'مدیریت روتین‌ها' : t('Routines') }
          ]}
        />
      </div>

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
            : <WeeklyScheduleSection S={S} update={update} nav={nav} mode={mode} />}
        </motion.div>
      </AnimatePresence>

      <PlanImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} />

      <ShareCardStudio {...share.studioProps} />

      {/* Universal Official Plan PDF Export Modal */}
      <PlanExportModal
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
      />
    </div>
  )
}

// The undo/delete helpers the route and its tests drive, kept on the page module.
export { deleteRoutineWithUndo, undoDeleteRoutine, takeOutOfLoop, undoTakeOut } from '@domains/plan/index.js'
