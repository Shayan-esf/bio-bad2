import { useLocation, useNavigate } from 'react-router-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import HealthOverviewScoreCard from '@domains/health/components/HealthOverviewScoreCard.jsx'
import HealthSyncReport from '@domains/health/components/HealthSyncReport.jsx'
import {
  HealthDevModeBar,
  HealthPeriodSwitch,
  HealthAssistantSummaryCard,
  HealthTimelineCard,
} from '@domains/health/index.js'
import { mergeHealthTimelineEvents } from '@domains/health/lib/health-timeline.js'
import { HealthSyncCard } from '@domains/health/features/sync-status/index.js'
import HealthViewModals from './HealthViewModals.jsx'
import HealthPrimaryVitalsCards from './HealthPrimaryVitalsCards.jsx'
import HealthAddonCards from './HealthAddonCards.jsx'
import HealthVitalsTailCards from './HealthVitalsTailCards.jsx'
import { useHealthViewState } from './useHealthViewState.js'

export default function HealthView({ scoreDetails = false }) {
  const nav = useNavigate()
  const { search } = useLocation()
  const scoreTab = new URLSearchParams(search).get('tab') || 'readiness'
  const vm = useHealthViewState()
  const {
    S, update, toast, isFa, isPaid, isDevAdmin, presenterMode, presenterModeKind,
    devMode, showAllDevCards, handleDevModeChange, handleToggleShowAllCards,
    shouldShowCard, shouldShowWomensCard,
    loading, syncing, isConnected, statusInfo, syncReport, readHistory, latestPeriod,
    showSettingsSheet, setShowSettingsSheet,
    showHistorySheet, setShowHistorySheet,
    showGuideModal, setShowGuideModal,
    showWebHealthNotice, setShowWebHealthNotice,
    setRefreshCount, phoneStatus, liveCadenceSpm,
    period, setPeriod, isWeekly, backendTimeline, timelineLoading,
    telemetry, telemetryMode, scoreDemo, scoreSnapshot, energyCard, assistantSummary,
    metricStatus, handleManualSync, handleRequestPhonePermission,
  } = vm

  const handleCardClick = (cardConfig) => {
    if (loading) return
    nav(cardConfig.route, { state: { healthDate: cardConfig.healthDate } })
  }

  const openHealthSettings = () => {
    if (!MOBILE) { setShowWebHealthNotice(true); return }
    setShowSettingsSheet(true)
  }

  const scoreCard = (
    <HealthOverviewScoreCard
      S={scoreSnapshot.data}
      now={scoreSnapshot.now}
      loading={!scoreDemo && (scoreSnapshot.loading || loading)}
      mode={telemetryMode}
      details={scoreDetails}
      initialTab={scoreTab}
      onTabChange={scoreDetails ? (tab) => nav(`/health/scores?tab=${tab}`, { replace: true }) : undefined}
      onOpenGauge={scoreDetails ? undefined : (tab) => nav(`/health/scores?tab=${tab}`)}
      onDetails={scoreDetails ? undefined : () => nav('/health/scores')}
      onReadiness={scoreDemo ? undefined : () => nav('/readiness')}
    />
  )

  if (scoreDetails) {
    const scoreHeroTone = scoreTab === 'stamina' ? 'purple' : scoreTab === 'recovery' ? 'blue' : 'emerald'
    const scoreHeroImage = scoreTab === 'stamina' ? 'hero-assistant.webp' : scoreTab === 'recovery' ? 'hero-oxygen.webp' : 'hero-steps.webp'
    return (
      <div className="narrow page-sections pb-24 text-start relative isolate">
        <PageHeader showBack title={t("Readiness, recovery & stamina")} icon="gauge" iconColor={scoreHeroTone} heroImage={scoreHeroImage} />
        <div className="page-sections health-widgets" data-demo={scoreDemo}>{scoreCard}</div>
      </div>
    )
  }

  return (
    <div className="narrow page-sections pb-24 text-start transition-all duration-300">
      <PageHeader
        showBack={false}
        title={t("Health Hub")}
        icon="heartPulse"
        iconColor="rose"
        actions={
          <div className="inline-flex items-center p-0.5 rounded-2xl bg-[#F7F7F7] dark:bg-[var(--surface-2)] border border-[var(--sep)]">
            <button
              type="button"
              onClick={() => setShowHistorySheet(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              title={t("Sync History")}
              aria-label={t("Sync History")}
            >
              <IllustratedIcon name="healthHistoryBlue" size={26} />
            </button>
            <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setShowGuideModal(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              title={t("Tracker & Health Connect Guide")}
              aria-label={t("Tracker & Health Connect Guide")}
            >
              <IllustratedIcon name="healthGuideBlue" size={26} />
            </button>
          </div>
        }
      />

      {!isPaid && !isDevAdmin && (
        <div
          onClick={() => nav('/settings/subscription')}
          className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-500/15 to-purple-500/15 border border-sky-500/30 hover:border-sky-500/50 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99] shadow-sm"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Icon name="crown" size={16} />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-black text-[var(--label)] truncate">{t("Exclusive to Plus & Premium")}</div>
              <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">
                {isFa
                  ? 'برای اتصال ساعت هوشمند و مشاهده تله‌متری زنده ضربان، خواب و HRV اشتراک خود را ارتقا دهید.'
                  : 'Upgrade to sync smartwatch & view live heart rate, sleep and HRV telemetry.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-extrabold shrink-0 transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
          >
            <span>{t("Upgrade")}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </button>
        </div>
      )}

      {isLocalhost() && !presenterMode && (
        <div className="flex items-center justify-between gap-3">
          <div className="text-start min-w-0">
            <div className="text-[13.5px] font-black text-[#0A090A] dark:text-white truncate">{t("My Health Overview")}</div>
            <div className="text-[11px] font-medium text-[#777677] dark:text-slate-400 truncate">
              {isWeekly ? t("7-day trends & averages") : t("Latest readings for today")}
            </div>
          </div>
          <HealthPeriodSwitch period={period} onChange={setPeriod} isFa={isFa} />
        </div>
      )}

      <div className="health-widgets" data-demo={scoreDemo}>{scoreCard}</div>

      <HealthAssistantSummaryCard
        headline={assistantSummary.headline}
        description={assistantSummary.description}
        badge={assistantSummary.badge}
        tone={assistantSummary.tone}
        chips={assistantSummary.chips}
        subtitle={isWeekly ? t("7-day status") : t("Today’s status")}
        actionLabel={t("Tracker setup guide")}
        onAction={() => setShowGuideModal(true)}
        isFa={isFa}
      />

      {isLocalhost() && !presenterMode && (
        <HealthDevModeBar
          mode={devMode}
          onModeChange={handleDevModeChange}
          showAllCards={showAllDevCards}
          onToggleShowAllCards={handleToggleShowAllCards}
        />
      )}

      <div className="page-sections health-widgets" data-demo={Boolean(presenterMode || (!MOBILE && isDevAdmin && devMode !== 'live'))}>
        <HealthSyncCard
          loading={(!MOBILE && isDevAdmin && devMode === 'checking') || loading}
          statusInfo={telemetry.syncStatus.statusInfo}
          healthConfig={telemetry.syncStatus.healthConfig}
          onManualSync={handleManualSync}
          onOpenSettings={openHealthSettings}
          syncing={telemetry.syncStatus.syncing || syncing}
          hasData={telemetry.syncStatus.hasData}
          cardState={!MOBILE && isDevAdmin && devMode !== 'live' ? devMode : null}
          onClick={openHealthSettings}
        />

        <HealthSyncReport report={syncReport} isFa={isFa} />

        {isWeekly && <h2 className="text-start text-sm font-bold">{t("Latest measurements")}</h2>}

        <HealthPrimaryVitalsCards
          isFa={isFa}
          telemetry={telemetry}
          shouldShowCard={shouldShowCard}
          metricStatus={metricStatus}
          handleCardClick={handleCardClick}
          liveCadenceSpm={liveCadenceSpm}
          phoneStatus={phoneStatus}
          handleRequestPhonePermission={handleRequestPhonePermission}
          isConnected={isConnected}
          syncing={syncing}
          loading={loading}
          statusInfo={statusInfo}
        />

        <HealthVitalsTailCards
          S={S}
          isFa={isFa}
          telemetry={telemetry}
          shouldShowCard={shouldShowCard}
          metricStatus={metricStatus}
          handleCardClick={handleCardClick}
          shouldShowWomensCard={shouldShowWomensCard}
          presenterMode={presenterMode}
          presenterModeKind={presenterModeKind}
          isDevAdmin={isDevAdmin}
          devMode={devMode}
          isConnected={isConnected}
          latestPeriod={latestPeriod}
        />

        <HealthAddonCards
          S={S}
          isFa={isFa}
          telemetry={telemetry}
          energyCard={energyCard}
          shouldShowCard={shouldShowCard}
          handleCardClick={handleCardClick}
          isConnected={isConnected}
          metricStatus={metricStatus}
        />

        <HealthTimelineCard
          events={mergeHealthTimelineEvents({
            backendEvents: presenterMode ? [] : backendTimeline,
            S,
            telemetry,
            today: todayISO(),
            sampleMode: (presenterMode && presenterModeKind !== 'empty') || (!MOBILE && isDevAdmin && devMode === 'sample'),
          })}
          loading={timelineLoading}
          onRefresh={() => setRefreshCount((c) => c + 1)}
        />
      </div>

      <HealthViewModals
        showSettingsSheet={showSettingsSheet}
        setShowSettingsSheet={setShowSettingsSheet}
        setRefreshCount={setRefreshCount}
        showHistorySheet={showHistorySheet}
        setShowHistorySheet={setShowHistorySheet}
        handleManualSync={handleManualSync}
        syncing={syncing}
        readHistory={readHistory}
        showGuideModal={showGuideModal}
        setShowGuideModal={setShowGuideModal}
        showWebHealthNotice={showWebHealthNotice}
        setShowWebHealthNotice={setShowWebHealthNotice}
        S={S}
        update={update}
        toast={toast}
        isFa={isFa}
      />
    </div>
  )
}
