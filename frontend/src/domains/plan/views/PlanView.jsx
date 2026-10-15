import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../store/core/useStore.js'
import { t, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import {
  starterPlanSheet, menuSheet, planHasRoutines, exportPlanFile, printWholePlan, importPlanFile
} from '../../../sheets.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import PlanImportModal from '../../../components/plan/PlanImportModal.jsx'
import { Segmented } from '../../../components/ui/controls.jsx'
import { DEMO } from '../../../lib/app/demo.js'
import { MOBILE } from '../../../lib/app/mobile.js'
import { coachAvailable } from '../../../lib/coach/coach.js'
import { scheduleModeOf } from '../../../lib/workout/rotation.js'

// Sub-features & Components
import RoutineManagementSection from '../features/routine-management/RoutineManagementSection.jsx'
import WeeklyScheduleSection from '../features/weekly-schedule/WeeklyScheduleSection.jsx'
import PlanAssistantBanner from '../components/PlanAssistantBanner.jsx'
import PlanStatsBar from '../components/PlanStatsBar.jsx'

export const PLAN_VIEW_KEY = 'gym_plan_view'
const readView = () => {
  try { return localStorage.getItem(PLAN_VIEW_KEY) === 'routines' ? 'routines' : 'schedule' } catch { return 'schedule' }
}

export default function PlanView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const config = useStore(s => s.config)
  const coachMode = useStore(s => s.coachLocal?.mode)
  const user = useStore(s => s.user)
  const fileRef = useRef(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [view, setViewState] = useState(readView)
  const setView = v => {
    setViewState(v)
    try { localStorage.setItem(PLAN_VIEW_KEY, v) } catch { }
  }

  const showCoach = coachAvailable(config, user, { demo: DEMO, mobile: MOBILE, coachMode })

  const openMenu = () => {
    const has = planHasRoutines(S)
    menuSheet({
      title: t('Plan'),
      subtitle: has ? null : t('Add an exercise to a routine first. An empty plan has nothing to share.'),
      items: [
        { icon: 'share', label: t('Export plan file'), sub: t('A small file a friend can import into their own openGym. Routines only, none of your workouts or weigh-ins.'), disabled: !has, onClick: exportPlanFile },
        { icon: 'note', label: t('Print / Save as PDF'), disabled: !has, onClick: printWholePlan },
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
      <div className="hdr flex items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          <h1 className="text-2xl font-black text-[var(--label-1)] tracking-tight m-0">
            {isFa ? 'برنامه تمرینی' : t('Plan')}
          </h1>
          <div className="sub text-xs font-semibold text-[var(--label-2)] mt-0.5">
            {isFa
              ? (mode === 'rotation' ? 'روتین‌های شما در یک چرخه پیوسته' : 'زمان‌بندی هفتگی روتین‌ها')
              : (mode === 'rotation' ? 'Your routines in a loop' : 'Your weekly routine')}
          </div>
        </div>

        <div className="hdr-acts flex flex-none items-center gap-2">
          <button
            type="button"
            className="w-10 h-10 rounded-2xl bg-[var(--surface)] hover:bg-[var(--surface-2)] active:scale-95 transition-all text-[var(--label-1)] flex items-center justify-center border border-[var(--sep)] cursor-pointer shadow-xs"
            onClick={() => setImportModalOpen(true)}
            aria-label={t('Import a plan file')}
            title={isFa ? 'درون‌ریزی برنامه (JSON / هوش مصنوعی)' : t('Import a plan file')}
          >
            <Icon name="download" style={{ fontSize: 16 }} />
          </button>
          <button
            type="button"
            className="w-10 h-10 rounded-2xl bg-[var(--surface)] hover:bg-[var(--surface-2)] active:scale-95 transition-all text-[var(--label-1)] flex items-center justify-center border border-[var(--sep)] cursor-pointer shadow-xs"
            onClick={openMenu}
            aria-label="Plan options"
            title={t('Plan options')}
          >
            <Icon name="share" style={{ fontSize: 16 }} />
          </button>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="application/json,.json" onChange={pickFile} hidden />

      {/* Plan Stats Overview */}
      <PlanStatsBar S={S} />

      {/* Plan Health Assistant Banner */}
      <PlanAssistantBanner S={S} />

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
    </div>
  )
}
