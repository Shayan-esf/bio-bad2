import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  calcCaffeineWeeklyTrend,
  getCaffeineDayLog,
  addCaffeineEntry,
  removeCaffeineEntry,
  toggleConfirmCaffeineDay,
  formatTime24,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '@domains/nutrition/lib/caffeine/settings.js'

import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

import DateStrip from '@shared/ui/DateStrip.jsx'

// Feature Components
import CaffeineCupSvg from '@domains/today/features/caffeine/CaffeineCupSvg.jsx'
import CaffeineLogSheet from '@domains/today/features/caffeine/CaffeineLogSheet.jsx'
import CaffeineSettingsSheet from '@domains/today/features/caffeine/CaffeineSettingsSheet.jsx'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateCaffeineBadges } from '@domains/badges/lib/badges-model.js'
import CaffeineShareDialog from './caffeine/CaffeineShareDialog.jsx'
import CaffeineInfoDialog from './caffeine/CaffeineInfoDialog.jsx'
import { CaffeineTodayTab } from './caffeine/CaffeineTodayTab.jsx'
import { CaffeineImpactTab } from './caffeine/CaffeineImpactTab.jsx'
import { CaffeineTrendsTab } from './caffeine/CaffeineTrendsTab.jsx'

export default function CaffeineView() {
  const isFa = baseLang(getLang()) === 'fa'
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
  const settings = useMemo(
    () => resolveCaffeineSettings(caffeineState.settings, recoveryGoals),
    [caffeineState.settings, recoveryGoals]
  )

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
        <CaffeineTodayTab
          dayLog={dayLog}
          settings={settings}
          dayDate={dayDate}
          isFa={isFa}
          onSaveEntry={handleSaveEntry}
          onToggleConfirmDay={handleToggleConfirmDay}
          onEditEntry={entry => {
            setEditingEntry(entry)
            setLogSheetOpen(true)
          }}
          onDeleteEntry={handleDeleteEntry}
        />
      )}

      {/* Tab 2: Sleep & Training Impact */}
      {activeTab === 'impact' && (
        <CaffeineImpactTab
          daySummary={daySummary}
          isFa={isFa}
          onSaveEntry={handleSaveEntry}
        />
      )}

      {/* Tab 3: Trends & Weekly Analytics */}
      {activeTab === 'trends' && (
        <CaffeineTrendsTab
          weeklyTrend={weeklyTrend}
          selectedIso={selectedIso}
          isFa={isFa}
          onSelectIso={setSelectedIso}
        />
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
