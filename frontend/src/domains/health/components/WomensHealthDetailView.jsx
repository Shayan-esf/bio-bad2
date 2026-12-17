import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { CYCLE_PHASES, womensAsset } from '../lib/womens/womens-model.js'
import '@shared/ui/page-header.css'
import {
  CycleBlossomBackground,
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
  WomensPhaseSections,
  WomensAthleticSections,
  WomensCareSections,
  WomensModals,
  useWomensHealthState
} from '../features/womens-details/index.js'

/**
 * WomensHealthDetailView
 * Full Delband-aligned physiological cycle and women's health view in Persian RTL,
 * combining Health Connect telemetry and self-report logs (with all AI/assistant cards excluded).
 */
export default function WomensHealthDetailView() {
  const nav = useNavigate()
  const state = useWomensHealthState()
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const onScroll = (e) => {
      const target = e?.target && e.target !== document && e.target !== window ? e.target : null
      const elScrollTop = target && typeof target.scrollTop === 'number' ? target.scrollTop : 0
      const winY = window.scrollY || document.documentElement?.scrollTop || 0
      const y = Math.max(winY, elScrollTop)

      const maxScroll = target && target.scrollHeight > target.clientHeight
        ? Math.max(1, target.scrollHeight - target.clientHeight)
        : Math.max(1, (document.documentElement?.scrollHeight || 1) - window.innerHeight)

      setScrollY(y)
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', onScroll, { capture: true })
  }, [])

  const isPinned = scrollY > 12

  const {
    isFa, today, selectedDay, setSelectedDay, cycleLength, periodLength, healthConnectVitals,
    mode, setMode, pregnancyWeek, pregnancyDay, dueDate, pregnancyTags, currentFlow, setCurrentFlow,
    selectedSymptoms, takenSupplements, doneRelief, logs, companions, friends, conceptionAttempts, protectionMethod, setProtectionMethod,
    lutealPrepState, pmsIntensity, setPmsIntensity, activeLoad, setActiveLoad,
    modulesConfig, selectedPhase, setShowModulesModal, setShowSymptomModal,
    setShowTestModal, setShowAskHelpModal, handleStartPeriodToday, handleToggleSymptom,
    handleToggleSupplement, handleToggleRelief, handleTogglePregnancyTag, handleUpdateDueDate, handleToggleAttempt,
    handleToggleLutealPrep, handleDeleteLog, handleOpenEditLog, handleNudgeFriend, handleInviteCompanion,
    handleToggleCompanionScope, handleRemoveCompanion
  } = state

  const phaseObj = CYCLE_PHASES[selectedPhase] || CYCLE_PHASES.period

  const headerBtnClass = isPinned
    ? 'w-[34px] h-[34px] rounded-[11px] bg-white dark:bg-slate-900 border border-[#EDEDF0] dark:border-white/10 shadow-[0_3px_10px_rgba(16,24,40,0.06)] text-[#0A090A] dark:text-slate-100 flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0'
    : 'w-[34px] h-[34px] rounded-[12px] bg-white/35 dark:bg-slate-900/40 border border-white/75 dark:border-white/15 backdrop-blur-sm text-[#0A090A] dark:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95 shrink-0'

  return (
    <div className="narrow pb-28 select-none text-start relative isolate min-h-screen">
      {/* Full-bleed Delband blossom hero wallpaper spanning full viewport width (100vw) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 h-[290px] overflow-hidden z-0"
        style={{
          left: '50%',
          width: '100vw',
          transform: 'translateX(-50%)'
        }}
      >
        <div className="w-full h-full opacity-[0.72] dark:opacity-25">
          <CycleBlossomBackground />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[135px] bg-gradient-to-b from-transparent via-[var(--bg,#F7F7F7)]/82 to-[var(--bg,#F7F7F7)] dark:via-slate-950/85 dark:to-slate-950" />
      </div>

      {/* Delband-style Sticky Header: transparent at top, full-bleed frosted & pinned on scroll */}
      <header
        className="sticky z-40 transition-all duration-200 mb-2"
        style={{ top: 'calc(var(--sat, 0px) + var(--conn, 0px) + var(--ghost, 0px))' }}
      >
        {/* Full-bleed frosted backdrop shown only when scrolled */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 -z-10 transition-all duration-200 rounded-b-[20px] ${
            isPinned
              ? 'opacity-100 bg-[var(--bg,#F7F7F7)]/88 dark:bg-slate-950/88 backdrop-blur-xl shadow-[0_6px_20px_rgba(16,24,40,0.08)]'
              : 'opacity-0'
          }`}
          style={{
            left: '50%',
            width: '100vw',
            transform: 'translateX(-50%)'
          }}
        >
          <div className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-b-[20px]">
            <div
              className="h-full transition-[width,opacity] duration-100"
              style={{
                width: `${Math.round(scrollProgress * 100)}%`,
                opacity: isPinned ? 0.65 : 0,
                backgroundColor: '#FF4D6D'
              }}
            />
          </div>
        </div>

        <div
          className={`flex items-center justify-between gap-2 transition-all duration-200 ${
            isPinned ? 'h-[54px]' : 'h-[60px]'
          }`}
        >
          {/* Right side (RTL start): Lotus badge + Title */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              className="page-header-icon-badge page-header-icon-badge--md"
              data-tone="pink"
              aria-hidden="true"
            >
              <img
                src={womensAsset('women-lotus.svg')}
                alt=""
                width="25"
                height="25"
                style={{ width: 25, height: 25, objectFit: 'contain' }}
              />
            </span>

            <div className="min-w-0 flex-1 text-start">
              <h1
                className={`m-0 font-black text-[#0A090A] dark:text-white leading-tight truncate tracking-tight transition-all ${
                  isPinned ? 'text-[16.5px]' : 'text-[18px] sm:text-[20px]'
                }`}
              >
                {isFa ? 'سلامت بانوان' : "Women's Health"}
              </h1>
            </div>
          </div>

          {/* Left side (RTL end): Settings + Info + Back */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              className={headerBtnClass}
              onClick={() => setShowModulesModal(true)}
              title={isFa ? 'تنظیمات و ماژول‌ها' : 'Settings'}
              aria-label={isFa ? 'تنظیمات و ماژول‌ها' : 'Settings'}
            >
              <Icon name="sliders" size={15} />
            </button>

            <button
              type="button"
              className={headerBtnClass}
              onClick={() => setShowInfoDialog(true)}
              title={isFa ? 'راهنمای علمی چرخه فیزیولوژیک و تمرین' : 'Cycle physiology & training guide'}
              aria-label={isFa ? 'اطلاعات' : 'Info'}
            >
              <Icon name="info" size={16} />
            </button>

            <button
              type="button"
              className={headerBtnClass}
              onClick={() => nav(-1)}
              title={isFa ? 'بازگشت' : 'Back'}
              aria-label={isFa ? 'بازگشت' : 'Back'}
            >
              <Icon name="chevronLeft" size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10">

        {/* 1. Dial Ring Card (if not pregnant) */}
        {mode !== 'pregnant' && modulesConfig.womens_ring !== false && (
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

        {/* 2. Symptom Quick Log Card */}
        {modulesConfig.womens_quick_log !== false && (
          <CycleSymptomQuickLogCard
            phase={selectedPhase}
            selectedSymptoms={selectedSymptoms}
            onToggleSymptom={handleToggleSymptom}
            onOpenFullLog={() => handleOpenEditLog(null)}
          />
        )}

        {/* 3. Phase Detail Card (without AI button) */}
        {mode !== 'pregnant' && modulesConfig.womens_phase !== false && (
          <CyclePhaseDetailCard
            day={selectedDay}
            cycleLength={cycleLength}
            isToday={selectedDay === today}
          />
        )}

        {/* 4. Mode Selector Card */}
        {modulesConfig.womens_mode_selector !== false && (
          <CycleModeSelectorCard mode={mode} onModeChange={setMode} />
        )}

        {/* 5. Mode & Phase Specific Sections */}
        {mode === 'pregnant' ? (
          <>
            <PregnancyTrackerCard week={pregnancyWeek} day={pregnancyDay} />
            <PregnancyDetailedCards
              week={pregnancyWeek}
              trimester={pregnancyWeek <= 13 ? 1 : pregnancyWeek <= 27 ? 2 : 3}
              showBrief={modulesConfig.pregnancy_brief !== false}
              showTemp={modulesConfig.pregnancy_temp !== false}
            />
            {modulesConfig.pregnancy_details !== false && (
              <PregnancyDetailsCard
                week={pregnancyWeek}
                day={pregnancyDay}
                dueDate={dueDate}
                selectedTags={pregnancyTags}
                onToggleTag={handleTogglePregnancyTag}
                onUpdateDueDate={handleUpdateDueDate}
              />
            )}
          </>
        ) : (
          <>
            {mode === 'track' && modulesConfig.womens_calendar !== false && (
              <CycleCalendarCard
                day={today}
                selectedDay={selectedDay}
                cycleLength={cycleLength}
                periodLength={periodLength}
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

            {modulesConfig.womens_body_signals !== false && (
              <CycleBodySignalsCard
                day={selectedDay}
                cycleLength={cycleLength}
                healthConnectVitals={healthConnectVitals}
              />
            )}

            <WomensAthleticSections
              mode={mode}
              day={selectedDay}
              cycleLength={cycleLength}
              modulesConfig={modulesConfig}
            />
          </>
        )}

        {/* 6. Daily Supplements Card */}
        {modulesConfig.womens_supplements !== false && (
          <CycleSupplementsCard
            day={selectedDay}
            cycleLength={cycleLength}
            mode={mode}
            takenSupplements={takenSupplements}
            onToggleSupplement={handleToggleSupplement}
          />
        )}

        {/* 7. Care Companion, Red Flags, Log History & Sharing */}
        <WomensCareSections
          modulesConfig={modulesConfig}
          day={selectedDay}
          cycleLength={cycleLength}
          logs={logs}
          companions={companions}
          friends={friends}
          activeLoad={activeLoad}
          doneRelief={doneRelief}
          onSelectLoad={setActiveLoad}
          onToggleRelief={handleToggleRelief}
          onOpenLogFlow={handleOpenEditLog}
          onDeleteLog={handleDeleteLog}
          onScopeChanged={handleToggleCompanionScope}
          onRemoveCompanion={handleRemoveCompanion}
          onInvite={handleInviteCompanion}
          onNudge={handleNudgeFriend}
          onOpenAskHelp={() => setShowAskHelpModal(true)}
        />

        {/* 8. Regularity Statistics (if not pregnant) */}
        {mode !== 'pregnant' && modulesConfig.womens_regularity !== false && (
          <CycleRegularityCard />
        )}

        {/* 9. Floating Cycle Quick Switcher + Return-to-Today Pill */}
        <div className="fixed end-4 bottom-24 z-40 flex items-center gap-2">
          {mode !== 'pregnant' && selectedDay !== today && (
            <button
              type="button"
              onClick={() => setSelectedDay(today)}
              className="flex items-center gap-1 px-3 py-2 rounded-full bg-white/95 dark:bg-slate-900/95 text-[#FF4D6D] shadow-lg backdrop-blur-md border border-[#FF4D6D]/25 active:scale-95 transition-all text-[11px] font-extrabold cursor-pointer"
              aria-label={isFa ? 'بازگشت به امروز' : 'Back to today'}
            >
              <Icon name="refresh" size={13} className="text-[#FF4D6D]" />
              <span>{isFa ? 'بازگشت به امروز' : 'Today'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTestModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0A090A]/92 dark:bg-slate-800/95 hover:bg-[#0A090A] text-white shadow-lg backdrop-blur-md border border-white/10 active:scale-95 transition-all text-[11px] font-extrabold cursor-pointer"
            aria-label={isFa ? 'دسترسی سریع به چرخه' : 'Cycle Simulator'}
          >
            <Icon name="tune" size={14} className="text-white" />
            <span>{`روز ${toPersianDigits(selectedDay)}`}</span>
            <span
              className="w-[7px] h-[7px] rounded-full shrink-0"
              style={{ backgroundColor: phaseObj.color }}
            />
          </button>
        </div>

        <PageInfoDialog
          isOpen={showInfoDialog}
          onClose={() => setShowInfoDialog(false)}
          isFa={isFa}
          icon="flower"
          tone="pink"
          category={isFa ? 'فیزیولوژی چرخه' : 'Cycle Physiology'}
          title={isFa ? 'راهنمای علمی چرخه قاعدگی، تمرین و تغذیه' : 'Menstrual Cycle, Training & Nutrition Guide'}
          bannerTitle={isFa ? 'هماهنگی تمرین و تغذیه با فازهای هورمونی:' : 'Syncing Training with Cycle Phases:'}
          bannerTag="5 Phases"
          bannerText={isFa
            ? 'نوسان استروژن و پروژسترون در طول چرخه روی انرژی، ریکاوری، دمای پایه بدن و تحمل شدت تمرین اثر می‌گذارد. ثبت منظم علائم و داده‌های پایشگر کمک می‌کند برنامه دقیق‌تری داشته باشید.'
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
    </div>
  )
}
