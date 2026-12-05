import { useRef, useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  starterPlanSheet, menuSheet, planHasRoutines, exportPlanFile, printWholePlan, importPlanFile
} from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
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
  const [showInfoDialog, setShowInfoDialog] = useState(false)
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
        { icon: 'image', label: isFa ? t('Share') : 'Share program card', disabled: !has, onClick: () => share.open(buildPlanShareCard({
          routines: S?.routines || [],
          isFa,
          coachName: S?.coach?.name || '',
        })) },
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
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای طراحی برنامه تمرینی' : 'Training plan guide'}
        onShare={() => share.open(buildPlanShareCard({
          routines: S?.routines || [],
          isFa,
          coachName: S?.coach?.name || '',
        }))}
        shareTitle={isFa ? 'اشتراک‌گذاری کارت برنامه تمرینی' : 'Share program card'}
        actions={
          <div className="plan-header-actions flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="iconbtn"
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
              className="iconbtn"
              onClick={() => setImportModalOpen(true)}
              aria-label={isFa ? 'درون‌ریزی و ساخت هوشمند برنامه تمرینی' : 'Smart Plan Import & AI Routine'}
              title={isFa ? 'درون‌ریزی و ساخت برنامه با متن (هوش مصنوعی)' : 'درون‌ریزی برنامه / Import & Build Routine'}
            >
              <Icon name="sparkles" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={openMenu}
              aria-label="Plan options"
              title={t('Plan options')}
            >
              <Icon name="sliders" />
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
        <NutritionTodayCard S={S} todayISO={todayISO()} hideSupplements />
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

      {importModalOpen && createPortal(
        <PlanImportModal isOpen onClose={() => setImportModalOpen(false)} />,
        document.body
      )}

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="dumbbell"
        tone="blue"
        category={isFa ? 'برنامه‌ریزی تمرین' : 'Workout Programming'}
        title={isFa ? 'راهنمای طراحی و زمان‌بندی برنامه تمرینی' : 'Training Plan & Scheduling Guide'}
        bannerTitle={isFa ? 'دو حالت زمان‌بندی در بیوپاد:' : 'Two Scheduling Modes:'}
        bannerTag="Weekly · Rotation"
        bannerText={isFa
          ? 'می‌توانید روتین‌ها را روی روزهای ثابت هفته بچینید یا در حالت چرخشی (Rotation) اجرا کنید تا اگر یک روز تمرین جابه‌جا شد، نظم برنامه به هم نخورد.'
          : 'Assign routines to fixed weekdays or use Rotation mode so a missed day never breaks your training split.'}
        pillars={isFa ? [
          {
            tone: 'blue',
            icon: 'dumbbell',
            tag: 'حجم هفتگی',
            title: '۱. توزیع متعادل ست‌ها روی گروه‌های عضلانی',
            desc: 'برای هایپرتروفی مؤثر، معمولاً ۱۰ تا ۲۰ ست مؤثر هفتگی برای هر گروه عضلانی اصلی در ۲ نوبت توزیع می‌شود.',
            chips: ['۱۰-۲۰ ست هفتگی', 'تکرار ۲ بار در هفته'],
          },
          {
            tone: 'emerald',
            icon: 'sparkles',
            tag: 'خروجی و اشتراک',
            title: '۲. درون‌ریزی هوشمند، خروجی PDF و کارت اشتراک',
            desc: 'برنامه خود را با متن یا فایل وارد کنید، PDF رسمی بگیرید یا کارت تصویری برنامه را با دوستان و مربی به اشتراک بگذارید.',
            chips: ['PDF رسمی', 'درون‌ریزی متنی', 'کارت اشتراک'],
          },
        ] : [
          {
            tone: 'blue',
            icon: 'dumbbell',
            tag: 'Weekly Volume',
            title: '1. Balanced Weekly Muscle Volume',
            desc: 'Aim for 10–20 hard sets per major muscle group per week, ideally split across 2 sessions.',
            chips: ['10–20 sets/wk', '2x frequency'],
          },
          {
            tone: 'emerald',
            icon: 'sparkles',
            tag: 'Export & Share',
            title: '2. Smart Import, PDF Export & Share Card',
            desc: 'Import routines from text or JSON, export a printable PDF, or share a visual program card.',
            chips: ['PDF export', 'Text import', 'Share card'],
          },
        ]}
      />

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
