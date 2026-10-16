import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { todayISO } from '../../lib/i18n/format.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  calculateComprehensiveReadiness,
} from '../../lib/readiness/readiness-model.js'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import RecoveryBattery3dSvg from '../../domains/today/features/readiness/RecoveryBattery3dSvg.jsx'
import ReadinessPillarsCard from '../../domains/today/features/readiness/ReadinessPillarsCard.jsx'
import ReadinessCheckInSection from '../../domains/today/features/readiness/ReadinessCheckInSection.jsx'
import ReadinessWeeklyTrendCard from '../../domains/today/features/readiness/ReadinessWeeklyTrendCard.jsx'
import AchievementBadgesCard from '../../components/badges/AchievementBadgesCard.jsx'
import { evaluateReadinessBadges } from '../../lib/badges/badges-model.js'
import ReadinessShareDialog from './readiness/ReadinessShareDialog.jsx'
import ReadinessInfoDialog from './readiness/ReadinessInfoDialog.jsx'
import ReadinessBlogCard from './readiness/ReadinessBlogCard.jsx'

export default function ReadinessDetailView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [showCheckInForm, setShowCheckInForm] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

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
        title={isFa ? 'باتری آمادگی و ریکاوری عصبی' : 'CNS Battery & Readiness'}
        subtitle={
          isFa
            ? 'پایش ۳ بعدی شارژ بدن بر اساس خواب، استرس و بار تمرینی'
            : '3D biological battery & recovery model'
        }
        icon="bolt"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه آمادگی' : 'Share readiness summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی باتری آمادگی و CNS' : 'Readiness science guide'}
        actions={
          <button
            type="button"
            className="iconbtn"
            onClick={() => setShowCheckInForm(prev => !prev)}
            aria-label={showCheckInForm ? (isFa ? 'بستن فرم' : 'Close') : (isFa ? 'خوداظهاری مود' : 'Log Mood')}
            title={showCheckInForm ? (isFa ? 'بستن فرم' : 'Close') : (isFa ? 'خوداظهاری مود' : 'Log Mood')}
          >
            <Icon name="pencil" style={{ fontSize: 17 }} />
          </button>
        }
      />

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
                {readiness.pillFa}
              </span>
              <span className="text-[11.5px] font-bold text-[var(--label-2)]">
                {isFa ? `شارژ باتری عصبی: ${toPersianDigits(readiness.score)}٪` : `Charge: ${readiness.score}%`}
              </span>
            </div>

            <h2 className="text-[22px] font-black text-[var(--label)] tracking-tight leading-snug m-0">
              {readiness.labelFa}
            </h2>

            <p className="text-[12.5px] text-[var(--label-2)] mt-2 font-medium leading-relaxed m-0">
              {readiness.descFa}
            </p>

            {/* Quick 3 Pillar Tags */}
            <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex-wrap text-[11px] font-extrabold">
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="moon" style={{ fontSize: 12, color: '#0284C7' }} />
                <span>{isFa ? 'خواب:' : 'Sleep:'}</span>
                <span className="text-[#0284C7]">{toPersianDigits(readiness.pillars.sleep.score)}٪</span>
              </div>
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="sparkles" style={{ fontSize: 12, color: '#10B981' }} />
                <span>{isFa ? 'استرس و مود:' : 'Mood:'}</span>
                <span className="text-emerald-600 dark:text-emerald-400">{toPersianDigits(readiness.pillars.stressMood.score)}٪</span>
              </div>
              <div className="flex items-center gap-1 text-[var(--label)] bg-white dark:bg-white/[0.05] px-2.5 py-1 rounded-lg border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
                <Icon name="dumbbell" style={{ fontSize: 12, color: '#F59E0B' }} />
                <span>{isFa ? 'آمادگی عضلانی:' : 'Muscles:'}</span>
                <span className="text-amber-600 dark:text-amber-400">{toPersianDigits(readiness.pillars.strain.score)}٪</span>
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
                {isFa ? 'تجویز هوشمند شدت تمرین امروز' : 'Daily Training Prescription'}
              </h3>
              <span className="text-[11px] text-[var(--label-2)]">
                {isFa ? 'تطبیق فشار ست‌ها با شارژ سیستم عصبی' : 'CNS strain auto-regulation'}
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-black text-[12.5px]">
            {readiness.recommendation.rpeTarget}
          </div>
        </div>

        <div className="mt-2.5 p-3 rounded-xl bg-white dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.05] shadow-2xs">
          <div className="text-[12.5px] font-black text-[var(--label)] mb-1">
            {readiness.recommendation.titleFa}
          </div>
          <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0 font-medium">
            {readiness.recommendation.volumeAdviceFa}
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

      {/* 5. The 3 Dependency Pillars Breakdown */}
      <ReadinessPillarsCard
        pillars={readiness.pillars}
        onOpenCheckIn={() => setShowCheckInForm(true)}
      />

      {/* Achievement Badges Card */}
      {readinessBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های ریکاوری و آمادگی' : 'Recovery & Readiness Badges'}
            scopes={readinessBadgeScopes}
            accent="#10B981"
            unitLabel={isFa ? 'نشان' : 'Badge'}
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
        labelFa={readiness.labelFa}
        sleepScore={readiness.pillars?.sleep?.score || 80}
        moodScore={readiness.pillars?.stressMood?.score || 80}
        strainScore={readiness.pillars?.strain?.score || 80}
        prescription={readiness.prescription?.headlineFa || readiness.descFa}
        onCopySuccess={msg => nav && window?.dispatchEvent(new CustomEvent('biopad-toast', { detail: msg }))}
      />

      {/* Info Dialog */}
      <ReadinessInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
