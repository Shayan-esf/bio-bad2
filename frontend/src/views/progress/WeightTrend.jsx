import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet, goalSheet } from '@app/sheets.jsx'
import { fmtNum, fmtDate, weekStartOf, todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import { weeklyWeights } from '@domains/workout/lib/history/bodyweight.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { AchievementBadgesCard } from '@domains/badges/index.js'
import { evaluateWeightBadges } from '@domains/badges/lib/badges-model.js'
import { buildWeightShareCard } from '@domains/weight/lib/weight-share-card.js'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import WeightInfoDialog from '@domains/weight/components/WeightInfoDialog.jsx'
import { ProgressPhotoUploadModal } from '@domains/stats/index.js'
import {
  ensureCheckinWorkoutForToday,
  setPhotoMeta,
} from '@domains/stats/lib/progress-photos-meta.js'
import { workoutMediaOf, WORKOUT_MEDIA_MAX } from '@domains/media/lib/media-refs.js'
import { addWorkoutMedia } from '@domains/media/lib/workout-media.js'
import { syncMedia } from '@domains/media/lib/media-sync.js'
import { useMediaPicker } from '@domains/media/index.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'

import './weight-detail.css'
import WeightScaleMetrics from '@domains/weight/features/weight-overview/WeightScaleMetrics.jsx'
import { recentWeightComparison } from '@domains/weight/lib/weight-tracking.js'
import { WeightGoalSummary, WeightProgressComparison } from '@domains/weight/features/weight-overview/WeightTrackingExtras.jsx'
import WeightHeroCard from '@domains/weight/features/weight-overview/WeightHeroCard.jsx'
import WeightMilestoneRoadmapCard from '@domains/weight/features/weight-overview/WeightMilestoneRoadmapCard.jsx'
import WeightProgressPhotoCtaCard from '@domains/weight/features/photos/WeightProgressPhotoCtaCard.jsx'
import BodyAnalysisCtaBanner from '@domains/weight/features/body-analysis/BodyAnalysisCtaBanner.jsx'
import BodyAnalysisReportCard from '@domains/weight/features/body-analysis/BodyAnalysisReportCard.jsx'
import WeightChartSection from '@domains/weight/features/weight-chart/WeightChartSection.jsx'
import WeightScienceInsightBanner from '@domains/weight/features/weight-insights/WeightScienceInsightBanner.jsx'
import WeightEnergySplitCard from '@domains/weight/features/weight-insights/WeightEnergySplitCard.jsx'
import WeightHistoryList from '@domains/weight/features/weight-history/WeightHistoryList.jsx'

export default function WeightTrendView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isAdmin = useStore(s => Boolean(s.user?.admin || s.user?.isLocalAdmin))
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = isFaLang()
  const unit = S?.unit || 'kg'
  const displayUnit = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : unit
  const records = S?.bodyweight
  const list = useMemo(() => (records || [])
    .filter(entry => /^\d{4}-\d{2}-\d{2}$/.test(entry?.d) && Number.isFinite(Number(entry.w)) && Number(entry.w) > 0)
    .sort((a, b) => a.d.localeCompare(b.d)), [records])
  const hasData = list.length > 0
  const hasBiometrics = Boolean(
    (Number(S?.profile?.weightKg) || Number(list[list.length - 1]?.w)) && Number(S?.profile?.heightCm)
  )
  const target = Number(S?.targetW)
  const targetW = Number.isFinite(target) && target > 0 ? target : null
  const today = todayISO()
  const comparison = useMemo(() => recentWeightComparison(list, today), [list, today])

  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [photoModalPose, setPhotoModalPose] = useState('front')
  const [range, setRange] = useState(90)
  const [activeTab, setActiveTab] = useState('weight')
  const tabs = [
    { id: 'weight', label: isFa ? 'هدف و سابقه' : 'Goal & history' },
    { id: 'body', label: isFa ? 'تحلیل بدن' : 'Body analysis' },
    { id: 'progress', label: isFa ? 'پیشرفت' : 'Progress' },
  ]

  const handleTabKey = (event, index) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let nextIndex
    switch (event.key) {
      case 'ArrowRight': nextIndex = index + (rtl ? -1 : 1); break
      case 'ArrowLeft': nextIndex = index + (rtl ? 1 : -1); break
      case 'Home': nextIndex = 0; break
      case 'End': nextIndex = tabs.length - 1; break
      default: return
    }

    event.preventDefault()
    const next = (nextIndex + tabs.length) % tabs.length
    setActiveTab(tabs[next].id)
    event.currentTarget.parentElement.children[next].focus()
  }
  const share = useShareCard()

  const { pick, busy: pickerBusy } = useMediaPicker()

  // Handler for confirmed photo upload from modal
  const handleConfirmPhotoUpload = async ({ file, meta }) => {
    if (!file) return
    const got = await pick(file)
    if (!got) return

    let targetWorkout = null
    let res = null

    update(s => {
      targetWorkout = ensureCheckinWorkoutForToday(s, isFa)
      if (workoutMediaOf(targetWorkout).length >= WORKOUT_MEDIA_MAX) {
        res = 'full'
        return
      }
      res = addWorkoutMedia(s, targetWorkout, got)
      if (res === 'added') {
        const photoKey = (targetWorkout.id || targetWorkout.start || targetWorkout.d) + ':' + got.hash
        setPhotoMeta(s, photoKey, {
          pose: meta.pose || 'front',
          shareWithCoach: Boolean(meta.shareWithCoach),
          weightKg: meta.weightKg != null ? Number(meta.weightKg) : (latest?.w != null ? Number(latest.w) : null),
          notes: meta.notes || '',
        })
      }
    })

    setShowPhotoModal(false)

    if (res === 'added') {
      toast(isFa ? 'عکس پیشرفت با موفقیت به پرونده اضافه شد' : t('Photo added'))
      syncMedia({ force: true })
    } else if (res === 'full') {
      toast(t('Up to {0} photos or videos per workout.', WORKOUT_MEDIA_MAX))
    } else {
      toast(isFa ? 'خطا در بارگذاری تصویر' : 'Upload error')
    }
  }

  // Latest and Previous entries
  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const isLoggedToday = latest?.d === today

  // Total delta from starting weight
  const first = hasData ? list[0] : null
  const totalDelta = latest && first && list.length > 1 ? Math.round((latest.w - first.w) * 10) / 10 : null

  // Distance to goal
  const goalDelta = targetW && latest ? Math.round((latest.w - targetW) * 10) / 10 : null
  const goalProgressPct = targetW && first && Number(first.w) !== targetW
    ? Math.min(100, Math.max(0, Math.round(((first.w - latest.w) / (first.w - targetW)) * 100)))
    : null

  // Weekly rolling averages
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(list, ws), [list, ws])
  const latestWeekAvg = weeks.length > 0 ? Math.round(weeks[0].avg * 10) / 10 : null
  const prevWeekAvg = weeks.length > 1 ? Math.round(weeks[1].avg * 10) / 10 : null
  const weekDelta = latestWeekAvg != null && prevWeekAvg != null ? Math.round((latestWeekAvg - prevWeekAvg) * 10) / 10 : null

  const weightBadgeScopes = useMemo(() => evaluateWeightBadges(S), [S])

  // Filtered dataset according to active timeframe
  const filteredList = useMemo(() => {
    const cutoff = new Date(today + 'T12:00:00')
    cutoff.setDate(cutoff.getDate() - range + 1)
    return list.filter(entry => entry.d <= today && new Date(entry.d + 'T12:00:00') >= cutoff)
  }, [list, range, today])

  // Chart data points
  const chartPoints = useMemo(() => {
    if (!filteredList.length) return []
    const pts = filteredList.map(b => ({
      t: new Date(b.d + 'T12:00:00').getTime(),
      y: Number(b.w),
      d: b.d,
      note: `${isFa ? toPersianDigits(fmtNum(b.w)) : fmtNum(b.w)} ${displayUnit}`,
    }))
    return pts.sort((a, b) => a.t - b.t)
  }, [filteredList, displayUnit, isFa])

  // Weight entry deletion
  const deleteEntry = entryDate => {
    update(s => {
      s.bodyweight = (s.bodyweight || []).filter(x => x.d !== entryDate)
    })
  }

  const confirmDelete = entryDate => {
    const entry = (S?.bodyweight || []).find(x => x.d === entryDate)
    const weightVal = entry?.w ? (isFa ? toPersianDigits(fmtNum(entry.w)) : fmtNum(entry.w)) : ''
    confirmSheet({
      title: isFa ? 'حذف رکورد وزن؟' : t('Delete weigh-in?'),
      message: `${fmtDate(entryDate, true)} · ${weightVal} ${displayUnit}`,
      confirmText: isFa ? 'حذف رکورد' : t('Delete'),
      danger: true,
      onConfirm: () => deleteEntry(entryDate),
    })
  }

  // Rate of change analysis
  const rateAnalysis = useMemo(() => {
    if (!weeks || weeks.length < 2) return null
    const recentWeeks = weeks.slice(0, 4)
    const validDeltas = recentWeeks.map(w => w.delta).filter(d => d != null && Number.isFinite(d))
    if (!validDeltas.length) return null
    const avgDelta = validDeltas.reduce((acc, d) => acc + d, 0) / validDeltas.length
    const rounded = Math.round(avgDelta * 10) / 10
    return {
      avgWeeklyDelta: rounded,
      isLoss: rounded < 0,
      isGain: rounded > 0,
      isStable: rounded === 0,
    }
  }, [weeks])

  return (
    <div className="narrow weight-detail relative isolate min-h-screen">

      <PageHeader
        title={isFa ? 'وزن و روند تغییرات' : t('Body weight')}
        icon="scale"
        iconColor="peach"
        heroImage="hero-weight-trend.webp"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={chartPoints.length ? () => share.open(buildWeightShareCard({
          isFa,
          unit: displayUnit,
          points: chartPoints,
          latest: latest?.w ?? null,
          first,
          targetW,
          weekDelta,
          totalDelta,
          goalDelta,
          goalProgressPct,
          weighIns: list.length,
        })) : undefined}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه وزن' : 'Share weight trend'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی وزن و متابولیسم' : 'Weight science guide'}
      />

      <WeightHeroCard
        latest={latest}
        prev={prev}
        displayUnit={displayUnit}
        isFa={isFa}
        isLoggedToday={isLoggedToday}
        reminder={S?.customReminders?.find(item => item.id === 'weight-checkin')}
        update={update}
      />

      {hasData && (
        <WeightChartSection
          chartPoints={chartPoints}
          comparison={comparison}
          targetW={targetW}
          range={range}
          setRange={setRange}
          displayUnit={displayUnit}
          isFa={isFa}
        />
      )}

      <div className="weight-detail-tabs" role="tablist" aria-label={isFa ? 'بخش‌های وزن' : 'Weight sections'}>
        {tabs.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`weight-tab-${id}`}
            aria-controls={`weight-panel-${id}`}
            aria-selected={activeTab === id}
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
            onKeyDown={event => handleTabKey(event, index)}
          >
            {label}
          </button>
        ))}
      </div>

      <section role="tabpanel" id="weight-panel-weight" aria-labelledby="weight-tab-weight" hidden={activeTab !== 'weight'}>
        {activeTab === 'weight' && (
          <div className="weight-detail-panel">
            <section className="card card-energy text-start" aria-labelledby="weight-goal-title">
              <div className="flex items-center justify-between gap-3">
                <div className="weight-detail-heading">
                  <CardIcon name="target" tone="peach" size="md" />
                  <div className="min-w-0">
                    <h2 id="weight-goal-title">{isFa ? 'هدف وزن' : 'Weight goal'}</h2>
                    <p>
                      {targetW != null
                        ? `${isFa ? toPersianDigits(fmtNum(targetW)) : fmtNum(targetW)} ${displayUnit}`
                        : (isFa ? 'وزن هدف خود را مشخص کنید.' : 'Set a target weight.')}
                    </p>
                  </div>
                </div>
                <button type="button" className="weight-detail-secondary shrink-0 text-xs font-bold" onClick={() => goalSheet()}>
                  {targetW != null ? (isFa ? 'ویرایش هدف' : 'Edit goal') : (isFa ? 'تعیین هدف' : 'Set goal')}
                </button>
              </div>
              {goalProgressPct != null && (
                <progress className="mt-3 block w-full accent-[var(--weight-accent)]" value={goalProgressPct} max={100}
                  aria-label={isFa ? 'پیشرفت تا وزن هدف' : 'Progress toward target weight'} />
              )}
              <WeightGoalSummary first={first?.w} current={comparison.current} target={targetW}
                unit={unit} displayUnit={displayUnit} marginKg={S?.weightGoalMarginKg} isFa={isFa}
                onMarginChange={value => update(state => { state.weightGoalMarginKg = value })} />
            </section>

            <WeightEnergySplitCard S={S} isFa={isFa} onOpenCalories={() => nav('/calories')} />

            <WeightHistoryList
              weeks={weeks}
              displayUnit={displayUnit}
              isFa={isFa}
              onConfirmDelete={confirmDelete}
            />
          </div>
        )}
      </section>

      <section role="tabpanel" id="weight-panel-body" aria-labelledby="weight-tab-body" hidden={activeTab !== 'body'}>
        {activeTab === 'body' && (
          <div className="weight-detail-panel">
            <WeightScaleMetrics date={today} isFa={isFa} isAdmin={isAdmin} unit={unit} />

            {!S?.profile?.fullAnalysisDone && (
              <BodyAnalysisCtaBanner
                S={S}
                update={update}
                latestWeight={latest}
                isFa={isFa}
              />
            )}

            {(hasBiometrics || S?.profile?.fullAnalysisDone) && (
              <BodyAnalysisReportCard
                S={S}
                update={update}
                latestWeight={latest}
                isFa={isFa}
                rateAnalysis={rateAnalysis}
              />
            )}

            {hasData && (
              <WeightScienceInsightBanner
                targetW={targetW}
                goalDelta={goalDelta}
                rateAnalysis={rateAnalysis}
                displayUnit={displayUnit}
                isFa={isFa}
              />
            )}
          </div>
        )}
      </section>

      <section role="tabpanel" id="weight-panel-progress" aria-labelledby="weight-tab-progress" hidden={activeTab !== 'progress'}>
        {activeTab === 'progress' && (
          <div className="weight-detail-panel">
            {targetW != null && hasData && <WeightMilestoneRoadmapCard />}

            <WeightProgressComparison state={S} list={list} displayUnit={displayUnit} isFa={isFa}
              onOpenMeasurements={() => nav('/measurements')} />

            {isAddonActive(S, 'progress_photos') && (
              <WeightProgressPhotoCtaCard
                S={S}
                isFa={isFa}
                onOpenUpload={pose => {
                  setPhotoModalPose(pose || 'front')
                  setShowPhotoModal(true)
                }}
              />
            )}

            {weightBadgeScopes.length > 0 && (
              <div className="mb-4">
                <AchievementBadgesCard
                  title={isFa ? 'نشان‌های وزن و ترکیب بدنی' : 'Weight & Body Badges'}
                  scopes={weightBadgeScopes}
                  accent="#f97316"
                  className="card-energy"
                  headerIcon={<CardIcon name="trophy" tone="peach" size="md" />}
                  subtitle={isFa ? 'دستاوردهای ثبت وزن و پایش بدن' : 'Achievements for tracking weight and body measurements'}
                  unitLabel={isFa ? 'نشان' : 'Badge'}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Share Studio */}
      <ShareCardStudio {...share.studioProps} />

      {/* Info & Science Dialog */}
      <WeightInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />

      {/* Progress Photo Upload Modal with Recommended Pose Preselection */}
      <ProgressPhotoUploadModal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        onConfirmUpload={handleConfirmPhotoUpload}
        initialWeight={latest?.w || S?.profile?.weight || S?.profile?.weightKg || null}
        initialPose={photoModalPose}
        isFa={isFa}
        busy={pickerBusy}
      />
    </div>
  )
}
