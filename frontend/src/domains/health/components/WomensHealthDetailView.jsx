import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  CycleBlossomBackground,
  WomensAssistantHeroCard,
  CycleDialRingCard,
  CyclePhaseDetailCard,
  CycleCalendarCard,
  CycleModeSelectorCard,
  CycleBodySignalsCard,
  CycleSymptomQuickLogCard,
  CycleSupplementsCard,
  CycleRegularityCard,
  PregnancyTrackerCard,
  PregnancyDetailedCards,
  PregnancyDetailsCard,
  CycleEducationalVideoCard,
  WomensPhaseSections,
  WomensAthleticSections,
  WomensCareSections,
  WomensModals,
  useWomensHealthState
} from '../features/womens-details/index.js'

/**
 * WomensHealthDetailView
 * Modular physiological cycle and women's health view in Iranian Persian RTL.
 */
export default function WomensHealthDetailView() {
  const nav = useNavigate()
  const state = useWomensHealthState()

  const {
    isFa, today, selectedDay, setSelectedDay, cycleLength, periodLength,
    mode, setMode, pregnancyWeek, dueDate, pregnancyTags, currentFlow, setCurrentFlow,
    selectedSymptoms, takenSupplements, logs, conceptionAttempts, protectionMethod, setProtectionMethod,
    lutealPrepState, pmsIntensity, setPmsIntensity, activeLoad, setActiveLoad,
    modulesConfig, selectedPhase, setShowShareModal, setShowModulesModal, setShowSymptomModal,
    setShowTestModal, setShowAskHelpModal, handleStartPeriodToday, handleToggleSymptom,
    handleToggleSupplement, handleTogglePregnancyTag, handleUpdateDueDate, handleToggleAttempt,
    handleToggleLutealPrep, handleDeleteLog, handleOpenEditLog, toast
  } = state

  const pageSubtitle = mode === 'pregnant'
    ? isFa ? 'پایش بارداری و بیومتریک مادر' : 'Pregnancy Health'
    : isFa ? `روز ${toPersianDigits(selectedDay)} از ${toPersianDigits(cycleLength)} چرخه فیزیولوژیک` : `Day ${selectedDay} of ${cycleLength}`

  return (
    <div className="narrow pb-28 select-none text-start relative min-h-screen">
      <div className="pointer-events-none absolute -top-8 -inset-x-4 h-64 opacity-40 dark:opacity-20 blur-2xl -z-10">
        <CycleBlossomBackground />
      </div>

      <PageHeader
        title={isFa ? 'سلامت بانوان' : "Women's Health"}
        subtitle={pageSubtitle}
        icon="flower"
        iconColor="pink"
        onBack={() => nav(-1)}
        onShare={() => setShowShareModal(true)}
        actions={
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="iconbtn"
              onClick={() => setShowTestModal(true)}
              title={isFa ? 'شبیه‌ساز و تست چرخه' : 'Simulator'}
              aria-label={isFa ? 'شبیه‌ساز و تست چرخه' : 'Simulator'}
            >
              <Icon name="play" style={{ fontSize: 13 }} className="text-amber-500" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => setShowModulesModal(true)}
              title={isFa ? 'تنظیمات و ماژول‌ها' : 'Settings'}
              aria-label={isFa ? 'تنظیمات و ماژول‌ها' : 'Settings'}
            >
              <Icon name="sliders" style={{ fontSize: 14 }} className="text-rose-500" />
            </button>
          </div>
        }
      />

      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
          {isFa ? 'نمای اختصاصی چرخه' : 'Personalized View'}
        </span>
        <button
          type="button"
          onClick={() => setShowModulesModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
        >
          <Icon name="sliders" size={13} className="text-rose-500" />
          <span>{isFa ? 'شخصی‌سازی ماژول‌ها' : 'Customize Modules'}</span>
        </button>
      </div>

      {modulesConfig.womens_hero && (
        <WomensAssistantHeroCard
          day={selectedDay}
          cycleLength={cycleLength}
          phase={selectedPhase}
          hrv={selectedDay >= 15 ? 48 : 62}
          temp={selectedDay >= 15 ? 36.8 : 36.4}
          hasLoggedToday={selectedSymptoms.length > 0 || logs.some((l) => l.day === selectedDay)}
          onOpenLog={() => setShowSymptomModal(true)}
        />
      )}

      {mode === 'pregnant' ? (
        <>
          <PregnancyTrackerCard week={pregnancyWeek} />
          <PregnancyDetailedCards week={pregnancyWeek} trimester={pregnancyWeek <= 12 ? 1 : pregnancyWeek <= 27 ? 2 : 3} />
          {modulesConfig.pregnancy_details && (
            <PregnancyDetailsCard
              week={pregnancyWeek}
              dueDate={dueDate}
              selectedTags={pregnancyTags}
              onToggleTag={handleTogglePregnancyTag}
              onUpdateDueDate={handleUpdateDueDate}
            />
          )}
        </>
      ) : (
        <>
          {modulesConfig.womens_ring && (
            <CycleDialRingCard
              today={today}
              selectedDay={selectedDay}
              cycleLength={cycleLength}
              periodLength={periodLength}
              onSelectDay={setSelectedDay}
              onStartPeriod={handleStartPeriodToday}
            />
          )}
          {modulesConfig.womens_phase && (
            <CyclePhaseDetailCard day={selectedDay} cycleLength={cycleLength} isToday={selectedDay === today} />
          )}
          {modulesConfig.womens_calendar && (
            <CycleCalendarCard
              day={today}
              selectedDay={selectedDay}
              cycleLength={cycleLength}
              loggedDays={logs.map((l) => l.day)}
              onSelectDay={setSelectedDay}
            />
          )}
        </>
      )}

      {modulesConfig.womens_mode_selector && (
        <CycleModeSelectorCard mode={mode} onModeChange={setMode} />
      )}

      <WomensPhaseSections
        mode={mode}
        day={selectedDay}
        cycleLength={cycleLength}
        periodLength={periodLength}
        phase={selectedPhase}
        modulesConfig={modulesConfig}
        currentFlow={currentFlow}
        onSelectFlow={setCurrentFlow}
        conceptionAttempts={conceptionAttempts}
        onToggleAttempt={handleToggleAttempt}
        protectionMethod={protectionMethod}
        onSelectProtectionMethod={setProtectionMethod}
        lutealPrepState={lutealPrepState}
        onToggleLutealPrep={handleToggleLutealPrep}
        pmsIntensity={pmsIntensity}
        onSelectPmsIntensity={setPmsIntensity}
      />

      {mode !== 'pregnant' && modulesConfig.womens_body_signals && (
        <CycleBodySignalsCard day={selectedDay} cycleLength={cycleLength} />
      )}

      <WomensAthleticSections
        mode={mode}
        day={selectedDay}
        cycleLength={cycleLength}
        modulesConfig={modulesConfig}
      />

      {modulesConfig.womens_video && (
        <CycleEducationalVideoCard />
      )}

      {modulesConfig.womens_quick_log && (
        <CycleSymptomQuickLogCard
          selectedSymptoms={selectedSymptoms}
          onToggleSymptom={handleToggleSymptom}
          onOpenFullLog={() => setShowSymptomModal(true)}
        />
      )}

      {modulesConfig.womens_supplements && (
        <CycleSupplementsCard
          day={selectedDay}
          cycleLength={cycleLength}
          mode={mode}
          takenSupplements={takenSupplements}
          onToggleSupplement={handleToggleSupplement}
        />
      )}

      <WomensCareSections
        modulesConfig={modulesConfig}
        day={selectedDay}
        logs={logs}
        activeLoad={activeLoad}
        onSelectLoad={setActiveLoad}
        onOpenLogFlow={handleOpenEditLog}
        onDeleteLog={handleDeleteLog}
        onInvite={() => toast(isFa ? 'لینک دعوت اختصاصی کپی شد.' : 'Invite copied.')}
        onNudge={(to, msg) => toast(isFa ? `پیام به ${to} ارسال شد: ${msg}` : 'Nudge sent.')}
        onOpenAskHelp={() => setShowAskHelpModal(true)}
      />

      {mode !== 'pregnant' && modulesConfig.womens_regularity && (
        <CycleRegularityCard />
      )}

      <WomensModals state={state} />
    </div>
  )
}
