import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { todayISO } from '../../lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort } from '../../lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  calcCaffeineWeeklyTrend,
  getCaffeineDayLog,
  addCaffeineEntry,
  removeCaffeineEntry,
  toggleConfirmCaffeineDay,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  DEFAULT_CAFFEINE_DRINKS,
  CAFFEINE_KINDS,
  SLEEP_THRESHOLD_MG,
} from '../../lib/caffeine/caffeine.js'

import PageHeader from '../../components/ui/PageHeader.jsx'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'

import DateStrip from '../../components/ui/DateStrip.jsx'

// Feature Components
import CaffeineCupSvg from '../../domains/today/features/caffeine/CaffeineCupSvg.jsx'
import CaffeineTraceChart from '../../domains/today/features/caffeine/CaffeineTraceChart.jsx'
import CaffeineWindowCard from '../../domains/today/features/caffeine/CaffeineWindowCard.jsx'
import CaffeineLogSheet from '../../domains/today/features/caffeine/CaffeineLogSheet.jsx'
import CaffeineSettingsSheet from '../../domains/today/features/caffeine/CaffeineSettingsSheet.jsx'
import AchievementBadgesCard from '../../components/badges/AchievementBadgesCard.jsx'
import { evaluateCaffeineBadges } from '../../lib/badges/badges-model.js'
import CaffeineShareDialog from './caffeine/CaffeineShareDialog.jsx'
import CaffeineInfoDialog from './caffeine/CaffeineInfoDialog.jsx'
import CaffeineBlogCard from './caffeine/CaffeineBlogCard.jsx'

export default function CaffeineView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)
  const [activeTab, setActiveTab] = useState('today') // 'today' | 'impact' | 'trends'

  // Modals state
  const [logSheetOpen, setLogSheetOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const caffeineState = S?.caffeine || {}
  const recoveryGoals = S?.goals?.recovery || {}
  const settings = useMemo(() => {
    const base = { ...DEFAULT_CAFFEINE_SETTINGS }
    if (recoveryGoals.maxCaffeineMg) {
      base.dailyGoal = Number(recoveryGoals.maxCaffeineMg)
    }
    if (recoveryGoals.caffeineCutoffHoursBeforeSleep) {
      base.bufferHours = Number(recoveryGoals.caffeineCutoffHoursBeforeSleep)
    }
    if (recoveryGoals.targetBedTime) {
      const parts = String(recoveryGoals.targetBedTime).split(':').map(Number)
      if (Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        base.bedtime = parts[0] * 60 + parts[1]
      }
    }
    return { ...base, ...(caffeineState.settings || {}) }
  }, [caffeineState.settings, recoveryGoals])

  const dayDate = useMemo(() => new Date(selectedIso + 'T12:00:00'), [selectedIso])
  const dayLog = useMemo(
    () => getCaffeineDayLog(S, selectedIso),
    [S, selectedIso]
  )
  const daySummary = useMemo(
    () => calcCaffeineDaySummary(caffeineState, selectedIso, new Date(), settings),
    [caffeineState, selectedIso, settings]
  )
  const weeklyTrend = useMemo(
    () => calcCaffeineWeeklyTrend(caffeineState, selectedIso, 7),
    [caffeineState, selectedIso]
  )

  const caffeineBadgeScopes = useMemo(
    () => evaluateCaffeineBadges(S, selectedIso),
    [S, selectedIso]
  )

  // Handlers
  const handleSaveEntry = entryData => {
    update(draft => {
      const nextCaffeine = addCaffeineEntry(draft.caffeine, selectedIso, entryData)
      draft.caffeine = nextCaffeine
    }, false)

    toast(
      isFa
        ? `${entryData.name} ثبت شد (+${toPersianDigits(entryData.mg)} mg)`
        : `Logged ${entryData.name} (+${entryData.mg}mg)`
    )
  }

  const handleDeleteEntry = entryId => {
    update(draft => {
      const nextCaffeine = removeCaffeineEntry(draft.caffeine, selectedIso, entryId)
      draft.caffeine = nextCaffeine
    }, false)

    toast(isFa ? 'ثبت کافئین حذف شد' : 'Caffeine entry deleted')
  }

  const handleSaveSettings = nextSettings => {
    update(draft => {
      if (!draft.caffeine) draft.caffeine = {}
      draft.caffeine.settings = nextSettings
    }, false)

    toast(isFa ? 'تنظیمات کافئین به‌روز شد' : 'Caffeine settings saved')
  }

  const handleToggleConfirmDay = () => {
    update(draft => {
      const nextCaffeine = toggleConfirmCaffeineDay(draft.caffeine, selectedIso)
      draft.caffeine = nextCaffeine
    }, false)

    toast(
      dayLog.confirmed
        ? (isFa ? 'تأیید روز لغو شد' : 'Day confirmation undone')
        : (isFa ? 'روز تأیید شد' : 'Day confirmed')
    )
  }

  const cutoffStr = formatTime24(daySummary.cutoffTime, isFa)
  const isWindowOpen = new Date().getTime() < daySummary.cutoffTime.getTime()

  return (
    <div className="narrow pb-24" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      {/* 1. Header */}
      <PageHeader
        title={isFa ? 'پنجرهٔ کافئین' : 'Caffeine Window'}
        subtitle={isFa ? 'ردپای متابولیک، زمان‌بندی خواب و مکمل قبل تمرین' : 'Metabolic trace, sleep cutoff and pre-workout'}
        icon="coffee"
        iconColor="coffee"
        iconSize="lg"
        backTo="/home"
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه کافئین' : 'Share caffeine summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی کافئین و نیمه‌عمر' : 'Caffeine & half-life science guide'}
        actions={
          <button
            type="button"
            className="iconbtn"
            onClick={() => setSettingsSheetOpen(true)}
            aria-label={isFa ? 'تنظیمات پنجره' : 'Settings'}
            title={isFa ? 'تنظیمات پنجره' : 'Settings'}
          >
            <Icon name="gear" />
          </button>
        }
      />

      {/* 2. Date Switcher */}
      <div className="mb-4">
        <DateStrip
          selectedIso={selectedIso}
          onSelectIso={setSelectedIso}
          S={S}
          tone="peach"
          icon="coffee"
          title={isFa ? 'تقویم مصرف کافئین' : 'Caffeine Calendar'}
        />
      </div>

      {/* 3. Hero Snapshot Card */}
      <div
        className="card coffee"
        style={{
          padding: '18px',
          marginBottom: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {selectedIso === today ? (isFa ? 'کافئین امروز' : 'Today Intake') : (isFa ? 'کافئین این روز' : 'Day Intake')}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: '#A77450', letterSpacing: '-0.03em' }}>
                {toPersianDigits(daySummary.totalMg)}
              </span>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#A77450' }}>mg</span>
            </div>
          </div>
          <CaffeineCupSvg size={92} />
        </div>

        {/* Progress bar towards daily cap */}
        <div style={{ marginBottom: 12 }}>
          <div
            style={{
              height: 6,
              borderRadius: 99,
              background: 'var(--surface-3)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, daySummary.goalPct)}%`,
                background: daySummary.isOverGoal
                  ? '#d97706'
                  : 'linear-gradient(90deg, #A77450, #C4916B)',
                borderRadius: 99,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 4,
              fontSize: 10.5,
              color: 'var(--label-2)',
            }}
          >
            <span>
              {daySummary.isOverGoal
                ? (isFa ? `${toPersianDigits(daySummary.totalMg - daySummary.goal)} mg بالاتر از هدف` : `+${daySummary.totalMg - daySummary.goal}mg over cap`)
                : (isFa ? `${toPersianDigits(Math.max(0, daySummary.goal - daySummary.totalMg))} mg تا سقف روزانه` : `${daySummary.goal - daySummary.totalMg}mg to cap`)}
            </span>
            <span>
              {isFa ? `هدف: ${toPersianDigits(daySummary.goal)} mg` : `Goal: ${daySummary.goal}mg`}
            </span>
          </div>
        </div>

        {/* Cutoff & Bedtime Capsule */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div
            style={{
              padding: '8px 10px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 10 }}>
              {isFa ? 'پایان پنجرهٔ مجاز' : 'Caffeine Cutoff'}
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#A77450', marginTop: 2 }}>
              {cutoffStr}
            </div>
          </div>

          <div
            style={{
              padding: '8px 10px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div className="muted small" style={{ fontSize: 10 }}>
              {isFa ? 'باقی‌مانده در خواب' : 'At Bedtime'}
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: daySummary.remainingAtBed > 50 ? '#d97706' : '#059669',
                marginTop: 2,
              }}
            >
              {toPersianDigits(daySummary.remainingAtBed)} mg
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => {
            setEditingEntry(null)
            setLogSheetOpen(true)
          }}
          style={{
            width: '100%',
            padding: '11px 16px',
            background: '#A77450',
            color: '#fff',
            border: 'none',
            borderRadius: 14,
            fontWeight: 800,
            fontSize: 13,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            boxShadow: '0 4px 14px rgba(167, 116, 80, 0.35)',
          }}
        >
          <Icon name="plus" style={{ fontSize: 16 }} />
          <span>{isFa ? 'ثبت مصرف کافئین' : 'Log Caffeine Intake'}</span>
        </button>
      </div>

      {/* Achievement Badges Card for Caffeine */}
      {caffeineBadgeScopes.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های کنترل کافئین و خواب' : 'Caffeine & Sleep Badges'}
            scopes={caffeineBadgeScopes}
            accent="#A77450"
            unitLabel={isFa ? 'نشان' : 'Badge'}
          />
        </div>
      )}

      {/* 4. Tab Navigation Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 6,
          background: 'var(--surface-2)',
          padding: 4,
          borderRadius: 14,
          border: '1px solid var(--sep)',
          marginBottom: 16,
        }}
      >
        {[
          { id: 'today', labelFa: 'امروز و رد کافئین', labelEn: 'Today & Trace' },
          { id: 'impact', labelFa: 'اثر بر خواب و تمرین', labelEn: 'Sleep & Workout' },
          { id: 'trends', labelFa: 'روند و آمار هفتگی', labelEn: 'Trends & Stats' },
        ].map(tab => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 4px',
                borderRadius: 10,
                border: 'none',
                background: active ? 'var(--surface-1)' : 'transparent',
                color: active ? '#A77450' : 'var(--label-2)',
                fontWeight: active ? 800 : 600,
                fontSize: 11.5,
                cursor: 'pointer',
                boxShadow: active ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              {isFa ? tab.labelFa : tab.labelEn}
            </button>
          )
        })}
      </div>

      {/* Tab 1: Today & Trace */}
      {activeTab === 'today' && (
        <>
          {/* Interactive Elimination Curve */}
          <CaffeineTraceChart
            entries={dayLog.entries}
            settings={settings}
            dayDate={dayDate}
            now={new Date()}
          />

          {/* Decision Window: Can you still drink? */}
          <CaffeineWindowCard
            entries={dayLog.entries}
            settings={settings}
            dayDate={dayDate}
            now={new Date()}
            onLogDrink={drink => {
              handleSaveEntry({
                drinkId: drink.id,
                name: drink.name,
                kind: drink.kind,
                serving: drink.serving,
                mgPerServing: drink.mg,
                servings: 1,
                mg: drink.mg,
                at: new Date().toISOString(),
              })
            }}
          />

          {/* Timeline of Logged Drinks */}
          <div
            className="card"
            style={{
              padding: '16px',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CardIcon name="bookmark" tone="coffee" size="sm" />
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                  {isFa ? 'ثبت‌های این روز' : 'Today Intake Logs'}
                </h4>
              </div>
              <button
                type="button"
                onClick={handleToggleConfirmDay}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: dayLog.confirmed ? '#059669' : 'var(--label-2)',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Icon name={dayLog.confirmed ? 'check' : 'plus'} style={{ fontSize: 12 }} />
                <span>
                  {dayLog.confirmed
                    ? (isFa ? 'تأیید شده' : 'Confirmed')
                    : (isFa ? 'تأیید روز' : 'Confirm Day')}
                </span>
              </button>
            </div>

            {dayLog.entries.length === 0 ? (
              <div
                style={{
                  padding: '24px 12px',
                  textAlign: 'center',
                  color: 'var(--label-2)',
                  fontSize: 12,
                }}
              >
                <Icon name="coffee" style={{ fontSize: 28, color: '#A77450', opacity: 0.5, marginBottom: 8 }} />
                <div>
                  {dayLog.confirmed
                    ? (isFa ? 'روز بدون کافئین تأیید شده است' : 'Confirmed zero caffeine day')
                    : (isFa ? 'هنوز فنجانی ثبت نشده است' : 'No drinks logged yet')}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {dayLog.entries.map(entry => {
                  const entryTime = new Date(entry.at)
                  return (
                    <div
                      key={entry.id}
                      style={{
                        padding: '10px 12px',
                        background: 'var(--surface-2)',
                        borderRadius: 12,
                        border: '1px solid var(--sep)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: 'rgba(167, 116, 80, 0.12)',
                            color: '#A77450',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon
                            name={entry.kind === 'pre_workout' ? 'dumbbell' : entry.kind === 'tea' ? 'cup' : 'coffee'}
                            style={{ fontSize: 16 }}
                          />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                            {entry.name}
                          </div>
                          <div className="muted small" style={{ fontSize: 10.5, marginTop: 2 }}>
                            {formatTime24(entryTime, isFa)} · {toPersianDigits(entry.servings || 1)} وعده
                            {entry.note ? ` · ${entry.note}` : ''}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, fontWeight: 800, color: '#A77450' }}>
                          {toPersianDigits(entry.mg)} mg
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEntry(entry)
                            setLogSheetOpen(true)
                          }}
                          className="iconbtn"
                          style={{ width: 28, height: 28 }}
                        >
                          <Icon name="slider" style={{ fontSize: 12 }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="iconbtn"
                          style={{ width: 28, height: 28, color: 'var(--red)' }}
                        >
                          <Icon name="trash" style={{ fontSize: 12 }} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Educational & Blog Carousel */}
          <CaffeineBlogCard />
        </>
      )}

      {/* Tab 2: Sleep & Training Impact */}
      {activeTab === 'impact' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Bedtime Sleep Architecture Card */}
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <CardIcon name="moon" tone="purple" size="md" />
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                  {isFa ? 'آستانهٔ بالینی خواب (۵۰ میلی‌گرم)' : 'Clinical Sleep Threshold (50mg)'}
                </h4>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa ? 'استاندارد CDC و فیزیولوژی خواب عمیق' : 'CDC deep sleep clearance rule'}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                background: daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? 'rgba(16, 185, 129, 0.08)' : 'rgba(217, 119, 6, 0.08)',
                border: `1px solid ${daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? '#059669' : '#d97706'}33`,
                marginBottom: 12,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, color: daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG ? '#059669' : '#d97706' }}>
                {daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG
                  ? (isFa ? '✓ وضعیت خواب امشب ایمن است' : 'Deep Sleep Safe Tonight')
                  : (isFa ? '⚠️ خطر تأخیر در شروع خواب عمیق' : 'Risk of Delayed Sleep Onset')}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--label)', marginTop: 4, lineHeight: 1.6 }}>
                {isFa
                  ? `غلظت کافئین در خون هنگام خواب حدود ${toPersianDigits(daySummary.remainingAtBed)} میلی‌گرم تخمین زده می‌شود. مقادیر بالای ۵۰ میلی‌گرم، زمان ورود به مرحله خواب با امواج آهسته (Slow-Wave Sleep) را به تأخیر می‌اندازد.`
                  : `Blood caffeine concentration at bedtime is estimated at ~${daySummary.remainingAtBed}mg. Levels above 50mg delay Slow-Wave Deep Sleep.`}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
                <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'ساعت خواب هدف' : 'Bedtime'}</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
                  {formatTime24(daySummary.bedtime, isFa)}
                </div>
              </div>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
                <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'ورود به محدودهٔ خطر' : 'Late Log Count'}</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: daySummary.hasLateCaffeine ? '#d97706' : '#059669', marginTop: 2 }}>
                  {toPersianDigits(daySummary.lateEntriesCount)} {isFa ? 'ثبت دیرهنگام' : 'late doses'}
                </div>
              </div>
            </div>
          </div>

          {/* Pre-Workout Ergogenic Optimizer Card */}
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <CardIcon name="dumbbell" tone="amber" size="md" />
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                  {isFa ? 'پمپ و مکمل‌های قبل تمرین (Ergogenic)' : 'Athletic Pre-Workout Booster'}
                </h4>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa ? 'زمان‌بندی اوج اثر کافئین برای حداکثر توان عضلانی' : 'Peak plasma concentration timing'}
                </div>
              </div>
            </div>

            <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--label)', marginBottom: 12 }}>
              {isFa
                ? 'کافئین بین ۴۵ تا ۶۰ دقیقه پس از مصرف به اوج غلظت پلاسمایی (Peak Plasma Concentration) می‌رسد. برای جلسات سنگین با وزنه، مصرف ۱۵۰ تا ۲۰۰ میلی‌گرم کافئین حدود ۴۵ دقیقه پیش از شروع جلسه، بیشترین بازدهی عصبی-عضلانی را دارد.'
                : 'Caffeine reaches peak concentration 45-60 minutes post ingestion. Taking 150-200mg 45 min before resistance training maximizes neuromuscular drive.'}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  handleSaveEntry({
                    drinkId: 'pre_workout',
                    name: 'پمپ قبل تمرین (Pre-Workout)',
                    kind: 'pre_workout',
                    serving: 'یک اسکوپ',
                    mgPerServing: 200,
                    servings: 1,
                    mg: 200,
                    at: new Date().toISOString(),
                    note: 'قبل از شروع تمرین',
                  })
                }}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  background: 'rgba(217, 119, 6, 0.1)',
                  border: '1.5px solid rgba(217, 119, 6, 0.35)',
                  color: '#d97706',
                  borderRadius: 12,
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Icon name="plus" style={{ fontSize: 15 }} />
                <span>{isFa ? 'ثبت پمپ تمرین (+۲۰۰ mg)' : 'Log Pre-Workout (+200mg)'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Trends & Weekly Analytics */}
      {activeTab === 'trends' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Weekly 7-Day Bar Chart */}
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CardIcon name="chart" tone="coffee" size="sm" />
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
                  {isFa ? 'مصرف ۷ روز اخیر' : 'Past 7 Days Trend'}
                </h4>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#A77450' }}>
                {isFa ? `میانگین: ${toPersianDigits(weeklyTrend.avgDailyMg)} mg` : `Avg: ${weeklyTrend.avgDailyMg}mg`}
              </div>
            </div>

            {/* Bars */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 8,
                alignItems: 'flex-end',
                height: 120,
                paddingTop: 10,
                borderBottom: '1px solid var(--sep)',
                paddingBottom: 8,
              }}
            >
              {weeklyTrend.days.map(d => {
                const maxBar = Math.max(300, ...weeklyTrend.days.map(x => x.totalMg))
                const barHeight = Math.max(6, (d.totalMg / maxBar) * 90)
                const isSelected = d.date === selectedIso
                return (
                  <div
                    key={d.date}
                    onClick={() => setSelectedIso(d.date)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: 9, fontWeight: 700, color: d.totalMg > 0 ? '#A77450' : 'var(--label-3)' }}>
                      {d.totalMg > 0 ? toPersianDigits(d.totalMg) : '۰'}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 24,
                        height: barHeight,
                        borderRadius: 6,
                        background: isSelected
                          ? '#A77450'
                          : d.hasLate
                            ? '#d97706'
                            : d.totalMg > 0
                              ? 'rgba(167, 116, 80, 0.45)'
                              : 'var(--surface-3)',
                        transition: 'height 0.2s ease',
                      }}
                    />
                    <span style={{ fontSize: 10, fontWeight: isSelected ? 800 : 500, color: isSelected ? '#A77450' : 'var(--label-2)' }}>
                      {toPersianDigits(d.dayNum)}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Trend Summary KPIs */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                marginTop: 14,
              }}
            >
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
                <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'روزهای پاک و بدون تداخل خواب' : 'Sleep-Clean Days'}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#059669', marginTop: 2 }}>
                  {toPersianDigits(weeklyTrend.cleanDaysCount)} {isFa ? 'از ۷ روز' : 'of 7 days'}
                </div>
              </div>
              <div style={{ padding: '10px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--sep)' }}>
                <div className="muted small" style={{ fontSize: 10 }}>{isFa ? 'کل کافئین هفته' : 'Total Period'}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
                  {toPersianDigits(weeklyTrend.totalPeriodMg)} mg
                </div>
              </div>
            </div>
          </div>

          {/* Drink Kinds Breakdown */}
          <div className="card" style={{ padding: '16px' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'توزیع منابع کافئین' : 'Caffeine Sources Breakdown'}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.entries(weeklyTrend.kindTotals).map(([k, mg]) => {
                if (mg <= 0) return null
                const meta = CAFFEINE_KINDS[k] || CAFFEINE_KINDS.other
                const pct = weeklyTrend.totalPeriodMg > 0 ? Math.round((mg / weeklyTrend.totalPeriodMg) * 100) : 0
                return (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: meta.color }} />
                      <span style={{ fontWeight: 600, color: 'var(--label)' }}>{isFa ? meta.labelFa : meta.labelEn}</span>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--label)' }}>
                      {toPersianDigits(mg)} mg ({toPersianDigits(pct)}٪)
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CaffeineLogSheet
        isOpen={logSheetOpen}
        onClose={() => {
          setLogSheetOpen(false)
          setEditingEntry(null)
        }}
        onSave={handleSaveEntry}
        initialEntry={editingEntry}
        dayDate={dayDate}
        settings={settings}
        existingEntries={dayLog.entries}
      />

      <CaffeineSettingsSheet
        isOpen={settingsSheetOpen}
        onClose={() => setSettingsSheetOpen(false)}
        onSave={handleSaveSettings}
        settings={settings}
      />

      {/* Share Dialog */}
      <CaffeineShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMg={daySummary.totalMg}
        targetMg={settings.dailyTargetMg || 400}
        cutoffTimeStr={cutoffStr}
        currentMg={daySummary.currentMg}
        isWindowOpen={isWindowOpen}
        entriesCount={dayLog.entries?.length || 0}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Dialog */}
      <CaffeineInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
