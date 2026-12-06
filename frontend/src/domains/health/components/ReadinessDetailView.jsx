import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, fmtNum } from '@shared/lib/i18n/format.js'
import {
  calculateComprehensiveReadiness,
} from '@domains/health/lib/readiness/readiness-model.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import {
  HealthSyncStatusCard,
  MuscleRecoveryHeatmapCard,
  ReadinessCheckInSection,
  ReadinessPillarsCard,
  ReadinessWeeklyTrendCard,
  RecoveryBattery3dSvg,
  RecoveryTimeCountdownCard,
} from '@domains/today/index.js'
import {
  AchievementBadgesCard,
  evaluateReadinessBadges,
} from '@domains/badges/index.js'
import ReadinessShareDialog from './ReadinessShareDialog.jsx'
import ReadinessInfoDialog from './ReadinessInfoDialog.jsx'
import ReadinessBlogCard from './ReadinessBlogCard.jsx'
import ReadinessComingSoonModal from './ReadinessComingSoonModal.jsx'

export default function ReadinessDetailView() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)

  useEffect(() => {
    if (!user?.admin && !isLocalhost()) {
      nav('/home', { replace: true })
    }
  }, [user, nav])

  if (!user?.admin && !isLocalhost()) return null

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [showCheckInForm, setShowCheckInForm] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showComingSoonModal, setShowComingSoonModal] = useState(true)

  const readiness = useMemo(
    () => calculateComprehensiveReadiness(S, currentIso),
    [S, currentIso]
  )

  const readinessBadgeScopes = useMemo(
    () => evaluateReadinessBadges(S, currentIso),
    [S, currentIso]
  )

  return (
    <div className="narrow pb-20 select-none text-start">
      {/* 1. Universal Centralized Page Header */}
      <PageHeader
        title={t('CNS Battery & Readiness')}
        subtitle={t('3D biological battery & recovery model based on sleep, stress, and training strain')}
        icon="bolt"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={t('Share readiness summary')}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={t('Readiness science guide')}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="iconbtn text-blue-600 dark:text-blue-400"
              onClick={() => {
                const score = readiness?.score ?? readiness?.battery
                const q = isFa
                  ? `وضعیت آمادگی و ریکاوری من${score != null ? ` (${score}٪)` : ''} رو تحلیل کن و بگو امروز با چه شدتی تمرین کنم؟`
                  : `Analyze my readiness${score != null ? ` (${score}%)` : ''} and tell me how hard I should train today.`
                nav(`/assistant?q=${encodeURIComponent(q)}`)
              }}
              aria-label={isFa ? 'تحلیل با دستیار هوشمند' : 'Ask AI Assistant'}
              title={isFa ? 'تحلیل با دستیار هوشمند' : 'Ask AI Assistant'}
            >
              <Icon name="sparkles" style={{ fontSize: 16 }} />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => setShowCheckInForm(prev => !prev)}
              aria-label={showCheckInForm ? t('Close') : t('Log Mood')}
              title={showCheckInForm ? t('Close') : t('Log Mood')}
            >
              <Icon name="pencil" style={{ fontSize: 17 }} />
            </button>
          </div>
        }
      />

      {/* Date Navigator */}
      <div className="mb-4">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="mint"
          icon="calendar"
        />
      </div>

      {/* 2. Hero Biological Battery Energy Card */}
      <section className="card card-activity p-5 mb-4 relative overflow-hidden bg-gradient-to-br from-emerald-500/[0.08] via-sky-500/[0.04] to-[var(--surface)] border border-emerald-500/20 dark:border-emerald-400/20 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black"
                style={{
                  backgroundColor: readiness.pillBg,
                  color: readiness.pillFg,
                }}
              >
                {isFa ? (readiness.pillFa || readiness.pill) : (readiness.pill || readiness.pillFa)}
              </span>
              <span className="text-[11.5px] font-bold text-[var(--label-2)]">
                {t('CNS Battery Charge: {0}%', fmtNum(readiness.score))}
              </span>
            </div>

            <h2 className="text-[22px] font-black text-[var(--label)] tracking-tight leading-snug m-0">
              {isFa ? (readiness.labelFa || readiness.label) : (readiness.label || readiness.labelFa)}
            </h2>

            <p className="text-[12.5px] text-[var(--label-2)] mt-2 font-medium leading-relaxed m-0">
              {isFa ? (readiness.descFa || readiness.desc) : (readiness.desc || readiness.descFa)}
            </p>

            {/* Quick 3 Pillar Tags */}
            <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex-wrap text-[11px] font-extrabold">
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="moon" style={{ fontSize: 12, color: '#0284C7' }} />
                <span>{t('Sleep:')}</span>
                <span className="text-[#0284C7]">{fmtNum(readiness.pillars.sleep.score)}%</span>
              </div>
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="sparkles" style={{ fontSize: 12, color: '#10B981' }} />
                <span>{t('Mood:')}</span>
                <span className="text-emerald-600 dark:text-emerald-400">{fmtNum(readiness.pillars.stressMood.score)}%</span>
              </div>
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="dumbbell" style={{ fontSize: 12, color: '#F59E0B' }} />
                <span>{t('Muscles:')}</span>
                <span className="text-amber-600 dark:text-amber-400">{fmtNum(readiness.pillars.strain.score)}%</span>
              </div>
            </div>
          </div>

          {/* 3D Biological Energy Cell Battery */}
          <div className="shrink-0 flex flex-col items-center">
            <RecoveryBattery3dSvg score={readiness.score} size={82} showPercent />
          </div>
        </div>
      </section>

      {/* 3. BioPad Daily Training Prescription Card */}
      <section className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-emerald-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-emerald-500/20 dark:border-emerald-400/20 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Icon name="dumbbell" style={{ fontSize: 15 }} />
            </div>
            <div>
              <h3 className="m-0 text-[13.5px] font-black text-[var(--label)]">
                {t('Daily Training Prescription')}
              </h3>
              <span className="text-[11px] text-[var(--label-2)]">
                {t('CNS strain auto-regulation')}
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black text-[12.5px]">
            {readiness.recommendation.rpeTarget}
          </div>
        </div>

        <div className="mt-2.5 p-3 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
          <div className="text-[12.5px] font-black text-[var(--label)] mb-1">
            {isFa ? (readiness.recommendation.titleFa || readiness.recommendation.title) : (readiness.recommendation.title || readiness.recommendation.titleFa)}
          </div>
          <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0 font-medium">
            {isFa ? (readiness.recommendation.volumeAdviceFa || readiness.recommendation.volumeAdvice) : (readiness.recommendation.volumeAdvice || readiness.recommendation.volumeAdviceFa)}
          </p>
        </div>
      </section>

      {/* 4. Interactive Self-Reporting Check-In (Toggled or inline) */}
      {showCheckInForm && (
        <ReadinessCheckInSection
          targetIso={currentIso}
          onLogged={() => setShowCheckInForm(false)}
        />
      )}

      {/* Biological Recovery Time Countdown & Wearable Incentive */}
      <RecoveryTimeCountdownCard />

      {/* Wearable Biometric Sync Status Card */}
      <HealthSyncStatusCard />

      {/* 5. The 3 Dependency Pillars Breakdown */}
      <ReadinessPillarsCard
        pillars={readiness.pillars}
        onOpenCheckIn={() => setShowCheckInForm(true)}
      />

      {/* Muscle Soreness & Fatigue Heatmap Card */}
      <MuscleRecoveryHeatmapCard />

      {/* Achievement Badges Card */}
      {readinessBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={t('Recovery & Readiness Badges')}
            scopes={readinessBadgeScopes}
            accent="#10B981"
            unitLabel={t('Badge')}
          />
        </div>
      )}

      {/* 6. 7-Day Battery Charge Trend History */}
      <ReadinessWeeklyTrendCard S={S} targetIso={currentIso} />

      {/* Educational & Blog Carousel */}
      <ReadinessBlogCard />

      {/* Share Dialog */}
      <ReadinessShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        score={readiness.score}
        label={isFa ? (readiness.labelFa || readiness.label) : (readiness.label || readiness.labelFa)}
        sleepScore={readiness.pillars?.sleep?.score || 80}
        moodScore={readiness.pillars?.stressMood?.score || 80}
        strainScore={readiness.pillars?.strain?.score || 80}
        prescription={isFa ? (readiness.recommendation?.titleFa || readiness.descFa) : (readiness.recommendation?.title || readiness.desc)}
        onCopySuccess={msg => nav && window?.dispatchEvent(new CustomEvent('biopad-toast', { detail: msg }))}
      />

      {/* Info Dialog */}
      <ReadinessInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />

      {/* Under Preparation & Coming Soon Modal */}
      <ReadinessComingSoonModal
        isOpen={showComingSoonModal}
        onClose={() => setShowComingSoonModal(false)}
        onBack={() => nav(-1)}
      />
    </div>
  )
}
