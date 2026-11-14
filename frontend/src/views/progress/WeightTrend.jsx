import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { fmtNum, fmtDate, weekStartOf, todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits, isFaLang } from '@shared/lib/i18n/persian-date.js'
import { weeklyWeights } from '@domains/workout/lib/history/bodyweight.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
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

// Modular Feature Components
import WeightHeroCard from '@domains/weight/features/weight-overview/WeightHeroCard.jsx'
import WeightMetricGrid from '@domains/weight/features/weight-overview/WeightMetricGrid.jsx'
import WeightMilestoneRoadmapCard from '@domains/weight/features/weight-overview/WeightMilestoneRoadmapCard.jsx'
import WeightProgressPhotoCtaCard from '@domains/weight/features/photos/WeightProgressPhotoCtaCard.jsx'
import BodyAnalysisCtaBanner from '@domains/weight/features/body-analysis/BodyAnalysisCtaBanner.jsx'
import BodyAnalysisReportCard from '@domains/weight/features/body-analysis/BodyAnalysisReportCard.jsx'
import WeightChartSection from '@domains/weight/features/weight-chart/WeightChartSection.jsx'
import WeightScienceInsightBanner from '@domains/weight/features/weight-insights/WeightScienceInsightBanner.jsx'
import WeightHistoryList from '@domains/weight/features/weight-history/WeightHistoryList.jsx'

export default function WeightTrendView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = isFaLang()
  const unit = S?.unit || 'kg'
  const displayUnit = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : unit
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const hasBiometrics = Boolean(
    (Number(S?.profile?.weightKg) || Number(list[list.length - 1]?.w)) && Number(S?.profile?.heightCm)
  )
  const targetW = S?.targetW ? Number(S.targetW) : null
  const today = todayISO()

  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [photoModalPose, setPhotoModalPose] = useState('front')
  const [range, setRange] = useState(90)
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
  const goalProgressPct = targetW && first && first.w !== targetW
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
    if (range === 'all' || range >= 9999) return list
    const cutoff = Date.now() - range * 86400000
    const filtered = list.filter(b => {
      const ts = b.t || new Date(b.d + 'T12:00:00').getTime()
      return ts >= cutoff
    })
    return filtered.length > 0 ? filtered : list
  }, [list, range])

  // Chart data points
  const chartPoints = useMemo(() => {
    if (!filteredList.length) return []
    const pts = filteredList.map(b => ({
      t: b.t || new Date(b.d + 'T12:00:00').getTime(),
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
    <div className="narrow pb-12">
      {/* 1. Page Header with Back & Share Dialogs */}
      <PageHeader
        title={isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
        subtitle={isFa
          ? 'پایش نوسانات وزنی، میانگین متحرک هفتگی و ترکیب بدنی'
          : t('Track weight changes and weekly averages')}
        icon="scale"
        iconColor="peach"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        onShare={() => share.open(buildWeightShareCard({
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
        }))}
        shareTitle={isFa ? 'اشتراک‌گذاری کارنامه وزن' : 'Share weight trend'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی وزن و متابولیسم' : 'Weight science guide'}
      />

      {/* 2. Hero Interactive Card with 3D Scale Visual */}
      <WeightHeroCard
        latest={latest}
        prev={prev}
        targetW={targetW}
        displayUnit={displayUnit}
        isFa={isFa}
        isLoggedToday={isLoggedToday}
        goalDelta={goalDelta}
        goalProgressPct={goalProgressPct}
        rateAnalysis={rateAnalysis}
      />

      {/* 3. Key Metric Grid with 30-Day Trend */}
      <WeightMetricGrid
        list={list}
        latest={latest}
        isLoggedToday={isLoggedToday}
        latestWeekAvg={latestWeekAvg}
        weekDelta={weekDelta}
        displayUnit={displayUnit}
        isFa={isFa}
        targetW={targetW}
      />

      {/* 4. Interactive Long-Term Curve Chart (90d, 6m, 1y) */}
      <WeightChartSection
        chartPoints={chartPoints}
        targetW={targetW}
        range={range}
        setRange={setRange}
        displayUnit={displayUnit}
        isFa={isFa}
        goalProgressPct={goalProgressPct}
      />

      {/* 5. Scientific Insight Banner */}
      {hasData && (
        <WeightScienceInsightBanner
          targetW={targetW}
          goalDelta={goalDelta}
          rateAnalysis={rateAnalysis}
          displayUnit={displayUnit}
          isFa={isFa}
        />
      )}

      {/* 6. Milestones & Progress Roadmap Card */}
      <WeightMilestoneRoadmapCard />

      {/* 7. Visual Progress Photo CTA with Dynamic Recommendation */}
      <WeightProgressPhotoCtaCard
        S={S}
        isFa={isFa}
        onOpenUpload={pose => {
          setPhotoModalPose(pose || 'front')
          setShowPhotoModal(true)
        }}
      />

      {/* 8. Encouraging CTA Banner for Profile Completion & Exclusive Report */}
      {!S?.profile?.fullAnalysisDone && (
        <BodyAnalysisCtaBanner
          S={S}
          update={update}
          latestWeight={latest}
          isFa={isFa}
        />
      )}

      {/* 9. Comprehensive Body & Physiology Analysis Report */}
      {hasBiometrics && (
        <BodyAnalysisReportCard
          S={S}
          update={update}
          latestWeight={latest}
          isFa={isFa}
          rateAnalysis={rateAnalysis}
        />
      )}

      {/* 10. Achievement Badges */}
      {weightBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های وزن و ترکیب بدنی' : 'Weight & Body Badges'}
            scopes={weightBadgeScopes}
            accent="#F97316"
            unitLabel={isFa ? 'نشان' : 'Badge'}
          />
        </div>
      )}

      {/* 11. Weekly Grouped Weigh-ins List */}
      <WeightHistoryList
        weeks={weeks}
        displayUnit={displayUnit}
        isFa={isFa}
        onConfirmDelete={confirmDelete}
        targetW={targetW}
      />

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
