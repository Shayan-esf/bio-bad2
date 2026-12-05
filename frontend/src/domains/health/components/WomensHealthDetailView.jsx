import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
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
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const {
    isFa, today, selectedDay, setSelectedDay, cycleLength, periodLength,
    mode, setMode, pregnancyWeek, dueDate, pregnancyTags, currentFlow, setCurrentFlow,
    selectedSymptoms, takenSupplements, logs, companions, friends, conceptionAttempts, protectionMethod, setProtectionMethod,
    lutealPrepState, pmsIntensity, setPmsIntensity, activeLoad, setActiveLoad,
    modulesConfig, selectedPhase, setShowShareModal, setShowModulesModal, setShowSymptomModal,
    setShowTestModal, setShowAskHelpModal, handleStartPeriodToday, handleToggleSymptom,
    handleToggleSupplement, handleTogglePregnancyTag, handleUpdateDueDate, handleToggleAttempt,
    handleToggleLutealPrep, handleDeleteLog, handleOpenEditLog, handleNudgeFriend, handleInviteCompanion, toast
  } = state

  const pageSubtitle = mode === 'pregnant'
    ? isFa ? 'پایش بارداری و بیومتریک مادر' : 'Pregnancy Health'
    : isFa ? `روز ${toPersianDigits(selectedDay)} از ${toPersianDigits(cycleLength)} چرخه فیزیولوژیک` : `Day ${selectedDay} of ${cycleLength}`

  return (
    <div className="max-w-[420px] mx-auto px-4 pb-28 select-none text-start relative min-h-screen">
      <div className="pointer-events-none absolute -top-8 -inset-x-4 h-64 opacity-40 dark:opacity-20 blur-2xl -z-10">
        <CycleBlossomBackground />
      </div>

      <PageHeader
        title={isFa ? 'سلامت بانوان' : "Women's Health"}
        subtitle={pageSubtitle}
        icon="flower"
        iconColor="pink"
        onBack={() => nav(-1)}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی چرخه فیزیولوژیک و تمرین' : 'Cycle physiology & training guide'}
        onShare={() => setShowShareModal(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری گزارش سلامت بانوان' : 'Share cycle summary'}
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

      {/* 1. Assistant Hero Card (1:1 with Flutter SleepDetailAssistantCard) */}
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

      {/* 2. Dial Ring Card (if not pregnant) */}
      {mode !== 'pregnant' && modulesConfig.womens_ring && (
        <CycleDialRingCard
          today={today}
          selectedDay={selectedDay}
          cycleLength={cycleLength}
          periodLength={periodLength}
          loggedDays={logs.map((l) => l.day)}
          onSelectDay={setSelectedDay}
          onStartPeriod={handleStartPeriodToday}
        />
      )}

      {/* 3. Symptom Quick Log Card (placed directly under the dial, matching Flutter) */}
      {modulesConfig.womens_quick_log && (
        <CycleSymptomQuickLogCard
          phase={selectedPhase}
          selectedSymptoms={selectedSymptoms}
          onToggleSymptom={handleToggleSymptom}
          onOpenFullLog={() => setShowSymptomModal(true)}
        />
      )}

      {/* 4. Phase Detail Card (if not pregnant) */}
      {mode !== 'pregnant' && modulesConfig.womens_phase && (
        <CyclePhaseDetailCard
          day={selectedDay}
          cycleLength={cycleLength}
          isToday={selectedDay === today}
        />
      )}

      {/* 5. Mode Selector Card */}
      {modulesConfig.womens_mode_selector && (
        <CycleModeSelectorCard mode={mode} onModeChange={setMode} />
      )}

      {/* 6. Mode & Phase Specific Sections */}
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
          {mode === 'track' && modulesConfig.womens_calendar && (
            <CycleCalendarCard
              day={today}
              selectedDay={selectedDay}
              cycleLength={cycleLength}
              loggedDays={logs.map((l) => l.day)}
              onSelectDay={setSelectedDay}
            />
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

          {modulesConfig.womens_body_signals && (
            <CycleBodySignalsCard day={selectedDay} cycleLength={cycleLength} />
          )}

          <WomensAthleticSections
            mode={mode}
            day={selectedDay}
            cycleLength={cycleLength}
            modulesConfig={modulesConfig}
          />
        </>
      )}

      {/* 7. Daily Supplements Card */}
      {modulesConfig.womens_supplements && (
        <CycleSupplementsCard
          day={selectedDay}
          cycleLength={cycleLength}
          mode={mode}
          takenSupplements={takenSupplements}
          onToggleSupplement={handleToggleSupplement}
        />
      )}

      {/* 8. Care Companion, Red Flags, Log History & Sharing */}
      <WomensCareSections
        modulesConfig={modulesConfig}
        day={selectedDay}
        cycleLength={cycleLength}
        logs={logs}
        companions={companions}
        friends={friends}
        activeLoad={activeLoad}
        onSelectLoad={setActiveLoad}
        onOpenLogFlow={handleOpenEditLog}
        onDeleteLog={handleDeleteLog}
        onInvite={handleInviteCompanion}
        onNudge={handleNudgeFriend}
        onOpenAskHelp={() => setShowAskHelpModal(true)}
      />

      {/* 9. Regularity Statistics (if not pregnant) */}
      {mode !== 'pregnant' && modulesConfig.womens_regularity && (
        <CycleRegularityCard />
      )}

      {/* 10. Educational Video Card */}
      {modulesConfig.womens_video && (
        <CycleEducationalVideoCard />
      )}

      {/* 11. Floating Cycle Simulation Button (matching Flutter CycleTestButton) */}
      <button
        type="button"
        onClick={() => setShowTestModal(true)}
        className="fixed end-4 bottom-20 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 dark:bg-slate-800/95 hover:bg-slate-900 text-white shadow-xl backdrop-blur-md border border-white/10 active:scale-95 transition-all text-[11px] font-extrabold cursor-pointer"
        aria-label={isFa ? 'شبیه‌ساز و پرش چرخه' : 'Cycle Simulator'}
      >
        <Icon name="tune" size={14} className="text-white" />
        <span>{`روز ${toPersianDigits(selectedDay)}`}</span>
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: selectedPhase?.color || '#FF4D6D' }}
        />
      </button>

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="flower"
        tone="pink"
        category={isFa ? 'فیزیولوژی چرخه' : 'Cycle Physiology'}
        title={isFa ? 'راهنمای علمی چرخه قاعدگی، تمرین و تغذیه' : 'Menstrual Cycle, Training & Nutrition Guide'}
        bannerTitle={isFa ? 'هماهنگی تمرین و تغذیه با فازهای هورمونی:' : 'Syncing Training with Cycle Phases:'}
        bannerTag="4 Phases"
        bannerText={isFa
          ? 'نوسان استروژن و پروژسترون در طول چرخه روی انرژی، ریکاوری، دمای پایه بدن و تحمل شدت تمرین اثر می‌گذارد. ثبت منظم علائم کمک می‌کند برنامه هوشمندانه‌تری داشته باشید.'
          : 'Estrogen and progesterone shifts across your cycle influence energy, recovery, resting temperature, and training readiness.'}
        pillars={isFa ? [
          {
            tone: 'pink',
            icon: 'flower',
            tag: 'فاز فولیکولار',
            title: '۱. اوج توان تمرینی و حساسیت به کربوهیدرات',
            formula: 'افزایش تدریجی استروژن ← ریکاوری سریع‌تر و تحمل فشار بالاتر',
            desc: 'پس از پایان خونریزی تا تخمک‌گذاری، بهترین زمان برای تمرینات قدرتی سنگین، ثبت رکوردها و تمرینات پرفشار است.',
            chips: ['قدرت و رکورد', 'ریکاوری سریع', 'انرژی بالا'],
          },
          {
            tone: 'purple',
            icon: 'moon',
            tag: 'فاز لوتئال',
            title: '۲. افزایش دمای پایه و نیاز بیشتر به ریکاوری',
            formula: 'غالب شدن پروژسترون ← افزایش متابولیسم پایه و حساسیت به استرس',
            desc: 'در نیمه دوم چرخه، تمرکز بر خواب کافی، هیدراتاسیون، منیزیم و کنترل حجم تمرین از خستگی بیش‌ازحد و علائم PMS می‌کاهد.',
            chips: ['خواب و ریکاوری', 'کنترل PMS', 'تغذیه حمایتی'],
          },
        ] : [
          {
            tone: 'pink',
            icon: 'flower',
            tag: 'Follicular',
            title: '1. Higher Strength Capacity & Recovery',
            formula: 'Rising estrogen → faster recovery & higher intensity tolerance',
            desc: 'The follicular window up to ovulation is often ideal for progressive overload and high-intensity sessions.',
            chips: ['Strength focus', 'Faster recovery', 'High energy'],
          },
          {
            tone: 'purple',
            icon: 'moon',
            tag: 'Luteal',
            title: '2. Higher Resting Temp & Recovery Priority',
            formula: 'Higher progesterone → prioritize sleep, hydration & steady load',
            desc: 'Support the luteal phase with sleep hygiene, electrolytes, and moderate volume to ease PMS symptoms.',
            chips: ['Recovery', 'Hydration', 'Steady load'],
          },
        ]}
      />

      <WomensModals state={state} />
    </div>
  )
}
