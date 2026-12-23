import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  calculateSleepConsistency,
  formatDurationFa,
  withNapAdded,
  NAP_PRESETS,
  SLEEP_FACTORS,
} from '@domains/health/lib/sleep/sleep-model.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import {
  SleepMoon3dSvg,
  SleepDebtChart,
  SleepRangesTab,
  SleepLogModalSheet,
} from '@domains/today/index.js'
import {
  AchievementBadgesCard,
  evaluateSleepBadges,
} from '@domains/badges/index.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import SleepShareDialog from './SleepShareDialog.jsx'
import SleepInfoDialog from './SleepInfoDialog.jsx'
import SleepBlogCard from './SleepBlogCard.jsx'
import RecoveryPeerNormsCard from '../features/sleep-details/RecoveryPeerNormsCard.jsx'
import { useServerSleepAnalytics } from '../platform/health-analytics-api.js'
import FeatureUnlockGate from '@shared/ui/FeatureUnlockGate.jsx'
import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'

export default function SleepTrackerView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const sleepEntry = useMemo(() => sleepOf(S, currentIso), [S, currentIso])
  const needInfo = useMemo(() => calculateSleepNeed(S, currentIso), [S, currentIso])
  const evalScore = useMemo(
    () => calculateSleepScore(sleepEntry, needInfo.needMinutes),
    [sleepEntry, needInfo.needMinutes]
  )

  const targetHours = Math.max(4, Math.min(12, Math.round((needInfo.needMinutes || 480) / 60)))
  const serverSleepAnalytics = useServerSleepAnalytics({ days: 7, targetHours })

  const localConsistency = useMemo(
    () => calculateSleepConsistency(S, currentIso, 7),
    [S, currentIso]
  )
  const consistency = useMemo(() => {
    if (!serverSleepAnalytics?.hasData) return localConsistency
    if (typeof localConsistency === 'object' && localConsistency !== null) {
      return { ...localConsistency, score: serverSleepAnalytics.consistencyScore }
    }
    return serverSleepAnalytics.consistencyScore
  }, [localConsistency, serverSleepAnalytics])
  const debtMinutes = serverSleepAnalytics?.hasData
    ? serverSleepAnalytics.sleepDebtMinutes
    : (needInfo.debtMinutes || 0)

  const sleepBadgeScopes = useMemo(
    () => evaluateSleepBadges(S, currentIso),
    [S, currentIso]
  )

  const hasSleepProfile = Boolean(S?.profile?.sleepHours || S?.profile?.sleepTime)
  const hasRecorded = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  const handleOpenLog = () => {
    openSheet(close => <SleepLogModalSheet close={close} targetIso={currentIso} />)
  }

  const handleAddNap = minutes => {
    update(draft => {
      const next = withNapAdded(draft, currentIso, minutes)
      draft.sleep = next.sleep
    }, false)

    toast(
      isFa
        ? `چرت ریکاوری ثبت شد (+${toPersianDigits(minutes)} دقیقه)`
        : `Added ${minutes}m recovery nap`
    )
  }

  return (
    <div className="narrow pb-20 select-none text-start">
      {/* 1. Standard Centralized Page Header */}
      <PageHeader
        title={t("Sleep & Recovery")}
        subtitle={t("Sleep debt & recovery")}
        icon="moon"
        iconColor="purple"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={t("Share sleep summary")}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={t("Sleep & CNS science guide")}
        actions={
          <button
            type="button"
            className="iconbtn"
            onClick={handleOpenLog}
            aria-label={hasRecorded ? (t("Edit Sleep")) : (t("Log Sleep"))}
            title={hasRecorded ? (t("Edit Sleep")) : (t("Log Sleep"))}
          >
            <Icon name="pencil" style={{ fontSize: 17 }} />
          </button>
        }
      />

      {/* Mode Switcher: Health Connect vs Manual Self-Report */}
      <div className="flex items-center p-1 rounded-2xl bg-black/[0.04] dark:bg-white/[0.05] border border-black/[0.05] dark:border-white/[0.06] mb-4">
        <button
          type="button"
          onClick={() => nav('/sleep')}
          className="flex-1 py-2 px-3 rounded-xl text-[12px] font-bold text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-sky-500" />
          <span>{t("Health Connect Stream")}</span>
        </button>

        <button
          type="button"
          className="flex-1 py-2 px-3 rounded-xl text-[12px] font-black bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs flex items-center justify-center gap-1.5 transition-all"
        >
          <Icon name="pencil" style={{ fontSize: 12 }} />
          <span>{t("Self-Report Tracker")}</span>
        </button>
      </div>

      {/* Feature Unlock Gate if sleep target was skipped in questionnaire */}
      {!hasSleepProfile && (
        <FeatureUnlockGate
          featureName={t("Sleep Tracker")}
          featureBadge={t("Sleep Target Required")}
          icon="moon"
          title={t("Set Sleep Target")}
          description={isFa
            ? 'در پرسشنامه این فیلد را رد کرده بودید. اکنون با انتخاب میانگین ساعت خواب شبانه، نمودار بدهی خواب و نمره آمادگی شما فعال می‌شود.'
            : 'You skipped sleep setup in the questionnaire. Select your nightly target to unlock readiness scores.'}
          options={[
            { value: '7', label: t("7 hrs"), icon: 'moon' },
            { value: '8', label: t("8 hrs"), icon: 'sparkles' },
            { value: '9', label: t("9 hrs"), icon: 'bolt' },
          ]}
          defaultValue="8"
          unlockText={t("Unlock Sleep Tracker")}
          onUnlock={hours => {
            update(s => {
              const next = withProfileUpdated(s, { sleepHours: Number(hours) || 8 })
              Object.assign(s, next)
            })
            toast(t("Sleep target set!"))
          }}
        />
      )}

      {/* Date Navigation Strip */}
      <div className="mb-4">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="blue"
          icon="moon"
          title={t("Sleep Calendar")}
        />
      </div>

      {/* 2. Hero Biological Vessel Card */}
      <section className="card card-sleep p-5 mb-4 relative overflow-hidden bg-gradient-to-br from-indigo-500/[0.08] via-sky-500/[0.03] to-[var(--surface)] border border-sky-500/20 dark:border-sky-400/20 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                style={{
                  backgroundColor: `${evalScore.tone}20`,
                  color: evalScore.tone,
                }}
              >
                {evalScore.pillFa}
              </span>
              <span className="text-[11.5px] font-bold text-[var(--label-2)]">
                {isFa ? `امتیاز ریکاوری خواب: ${toPersianDigits(evalScore.score)}٪` : `Score: ${evalScore.score}%`}
              </span>
            </div>

            <div className="text-[32px] font-black text-[var(--label)] tracking-tight leading-tight">
              {hasRecorded ? formatDurationFa(sleepEntry.totalMinutes) : t("Not Logged")}
            </div>

            <p className="text-[12.5px] text-[var(--label-2)] mt-1.5 font-medium leading-relaxed">
              {hasRecorded
                ? (isFa
                    ? `خواب اصلی: ${formatDurationFa(sleepEntry.mainMinutes)} · چرت نیمروزی: ${toPersianDigits(sleepEntry.napMinutes)} دقیقه`
                    : `Main: ${Math.round(sleepEntry.mainMinutes / 60)}h · Nap: ${sleepEntry.napMinutes}m`)
                : (isFa
                    ? 'ثبت زمان خوابیدن و بیداری برای سنجش دقیق ریکاوری سیستم عصبی'
                    : 'Log your bedtime and wake time to calibrate CNS recovery')}
            </p>
          </div>

          {/* 3D Moon Orb */}
          <div className="shrink-0 cursor-pointer" onClick={handleOpenLog}>
            <SleepMoon3dSvg size={92} score={evalScore.score} />
          </div>
        </div>

        {/* Primary Action Button / Summary Strip */}
        {!hasRecorded ? (
          <div className="mt-4 pt-3.5 border-t border-black/[0.06] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={handleOpenLog}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:opacity-95 text-white font-black text-[13.5px] flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Icon name="plus" style={{ fontSize: 16 }} />
              <span>{t("Log Last Night's Sleep")}</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] text-[12px] font-bold flex-wrap">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-[var(--label)]">
                <Icon name="moon" style={{ fontSize: 13, color: '#0284C7' }} />
                <span>{t("Bed:")}</span>
                <span>{toPersianDigits(sleepEntry.bedTime)}</span>
              </div>
              <div className="flex items-center gap-1 text-[var(--label)]">
                <Icon name="sun" style={{ fontSize: 13, color: '#F59E0B' }} />
                <span>{t("Wake:")}</span>
                <span>{toPersianDigits(sleepEntry.wakeTime)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenLog}
              className="text-[12px] font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Icon name="pencil" style={{ fontSize: 13 }} />
              <span>{t("Edit Log")}</span>
            </button>
          </div>
        )}
      </section>

      {/* 3. Training Strain & Sleep Need Breakdown */}
      <section className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-sky-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-sky-500/20 dark:border-sky-400/20 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-[#0284C7] flex items-center justify-center">
              <Icon name="dumbbell" style={{ fontSize: 15 }} />
            </div>
            <div>
              <h3 className="m-0 text-[13.5px] font-black text-[var(--label)]">
                {t("Strain-Adaptive Sleep Need")}
              </h3>
              <span className="text-[11px] text-[var(--label-2)]">
                {t("Athletic recovery physiology")}
              </span>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-sky-500/15 text-[#0284C7] font-black text-[13px]">
            {formatDurationFa(needInfo.needMinutes)}
          </div>
        </div>

        {/* Reasons Breakdown List */}
        <div className="space-y-1.5 mt-2">
          {needInfo.reasons.map((r, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-white/[0.04] text-[12px] border border-black/[0.04] dark:border-white/[0.05] shadow-2xs"
            >
              <span className="text-[var(--label)] font-medium">{r.labelFa}</span>
              <span className="font-extrabold text-[#0284C7]">{formatDurationFa(r.extraMins)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Sleep Debt Chart Section */}
      <section className="mb-4">
        <SleepDebtChart S={S} targetIso={currentIso} />
      </section>

      {/* 5. Bedtime & Wake Time Ranges Tab Section */}
      <section className="mb-4">
        <SleepRangesTab S={S} targetIso={currentIso} />
      </section>

      {/* Achievement Badges Card */}
      {sleepBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={t("Sleep & Recovery Badges")}
            scopes={sleepBadgeScopes}
            accent="#6366F1"
            unitLabel={t("Badge")}
          />
        </div>
      )}

      {/* 6. Context Factors Badges */}
      {sleepEntry.factors?.length > 0 && (
        <section className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-emerald-500/[0.06] via-[var(--surface)] to-[var(--surface)] border border-emerald-500/20 dark:border-emerald-400/20 shadow-xs">
          <span className="text-[12px] font-extrabold text-[var(--label)] block mb-2.5">
            {t("Logged Factors")}
          </span>
          <div className="flex flex-wrap gap-2">
            {sleepEntry.factors.map(facId => {
              const meta = SLEEP_FACTORS.find(f => f.id === facId)
              if (!meta) return null
              return (
                <div
                  key={facId}
                  className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold border flex items-center gap-1.5 ${
                    meta.positive
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <Icon name={meta.icon} style={{ fontSize: 13 }} />
                  <span>{isFa ? meta.labelFa : meta.labelEn}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* 7. Quick Nap Presets Bar */}
      <section className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-amber-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs">
        <div className="flex items-center gap-2 mb-2.5">
          <Icon name="bolt" style={{ fontSize: 15, color: '#0EA5E9' }} />
          <span className="text-[13px] font-black text-[var(--label)]">
            {t("Quick Nap Presets")}
          </span>
        </div>
        <p className="text-[11.5px] text-[var(--label-2)] mb-3">
          {isFa
            ? 'یک چرت کوتاه در روز تمرین، سیستم عصبی را بازسازی و بدهی خواب را کاهش می‌دهد.'
            : 'A quick nap restores alertness and clears daily sleep debt.'}
        </p>

        <div className="grid grid-cols-2 min-[440px]:grid-cols-4 gap-2">
          {NAP_PRESETS.map(p => (
            <button
              key={p.minutes}
              type="button"
              onClick={() => handleAddNap(p.minutes)}
              className="p-2.5 rounded-xl bg-white dark:bg-white/[0.04] hover:bg-[#0284C7]/10 hover:border-[#0284C7]/30 border border-black/[0.05] dark:border-white/[0.06] text-center cursor-pointer transition-all active:scale-[0.98] shadow-2xs"
            >
              <div className="text-[13px] font-black text-[#0284C7]">
                +{toPersianDigits(p.minutes)} د
              </div>
              <div className="text-[10.5px] font-bold text-[var(--label)] mt-0.5 truncate">
                {p.labelFa.split(' ')[0]}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Age & Sex Sleep / Recovery Peer Norms */}
      <div className="mb-4">
        <RecoveryPeerNormsCard
          S={S}
          sleepHours={hasRecorded ? Math.round((sleepEntry.totalMinutes / 60) * 10) / 10 : null}
        />
      </div>

      {/* Educational & Blog Carousel */}
      <SleepBlogCard />

      {/* Share Dialog */}
      <SleepShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMinutes={sleepEntry.totalMinutes || 450}
        needMinutes={needInfo.needMinutes || 480}
        sleepScore={evalScore.score || 85}
        qualityLabel={evalScore.labelFa || 'مطلوب'}
        bedTime={sleepEntry.bedTime || '۲۳:۳۰'}
        wakeTime={sleepEntry.wakeTime || '۰۷:۰۰'}
        debtMinutes={debtMinutes}
        consistency={consistency}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Dialog */}
      <SleepInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
