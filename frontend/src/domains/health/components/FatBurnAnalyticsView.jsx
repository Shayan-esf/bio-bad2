import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'
import {
  FatBurnHeroCard,
  FatBurnMiniMetricsRow,
  FatBurnAssistantCard,
  FatBurnZonesChartCard,
  FatBurnTimelineCard,
  FatBurnWeeklyChartCard,
  FatBurnEducationalCard,
  FatBurnShareModal,
  FatBurnInfoModal
} from '../features/fat-burn-details/index.js'
import { resolveFatBurnData } from '../lib/fat-burn/fat-burn-helper.js'
import { getSampleClockWindow } from '../lib/sample-clock-window.js'
import { fetchFatBurnSummary, fetchHealthLatest } from '../platform/health-api.js'

export default function FatBurnAnalyticsView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

  // Dev / Admin preview simulation mode
  const isDevAdmin = isLocalhost() || Boolean(user?.admin) || Boolean(user?.isLocalAdmin) || (typeof window !== 'undefined' && window.location.search.includes('dev=1'))
  const [devMode, setDevMode] = useState(() => {
    try {
      const stored = sessionStorage.getItem('biopod_fatburn_dev_mode')
      if (stored) return stored
      return isLocalhost() ? 'sample' : 'live'
    } catch {
      return isLocalhost() ? 'sample' : 'live'
    }
  })

  const handleDevModeChange = (newMode) => {
    setDevMode(newMode)
    try {
      sessionStorage.setItem('biopod_fatburn_dev_mode', newMode)
    } catch {}
  }

  const effectiveMode = isDevAdmin ? devMode : 'live'

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [showShareModal, setShowShareModal] = useState(false)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  const [serverAnalysis, setServerAnalysis] = useState(null)
  const [backendLatest, setBackendLatest] = useState(null)

  // Fetch telemetry from server whenever date or reload triggers
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)

    Promise.all([
      fetchFatBurnSummary({ date: currentIso }).catch(() => null),
      fetchHealthLatest().catch(() => null)
    ])
      .then(([fbRes, latestRes]) => {
        if (!mounted) return
        if (fbRes?.ok && fbRes.analysis) {
          setServerAnalysis(fbRes.analysis)
        } else {
          setServerAnalysis(null)
        }
        if (latestRes?.ok) {
          setBackendLatest(latestRes)
        }
      })
      .catch(() => {
        if (mounted) setFetchError(true)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [currentIso, reloadCounter])

  const retryFetch = () => setReloadCounter(c => c + 1)

  // Resolve active data model
  const fatBurnData = useMemo(() => {
    return resolveFatBurnData({
      liveAnalysis: serverAnalysis,
      mode: effectiveMode,
      date: currentIso,
      isLocalhost: isLocalhost()
    })
  }, [serverAnalysis, effectiveMode, currentIso])

  const clockWindow = useMemo(
    () => (effectiveMode === 'sample' ? getSampleClockWindow() : null),
    [effectiveMode]
  )

  return (
    <div className="narrow pb-24 select-none text-start relative min-h-screen">
      {/* Top Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-12 -inset-x-8 h-72 opacity-35 dark:opacity-20 blur-3xl -z-10"
        style={{
          background: 'radial-gradient(circle at 50% 15%, rgba(16, 185, 129, 0.4), rgba(6, 182, 212, 0.15), transparent 70%)'
        }}
      />

      {/* Header */}
        <PageHeader
          title={isFa ? 'تحلیل زون ۲ و استقامت هوازی' : 'Zone 2 & Aerobic Base Analytics'}
          subtitle={
            isFa
              ? 'پایش زون ۲ (FatMax) و تفکیک زون‌های ضربان قلب با هلث کانکت'
              : 'Zone 2 aerobic endurance & Karvonen metabolic heart rate zones'
          }
          icon="flame"
          iconColor="emerald"
          iconSize="lg"
          onBack={() => nav(-1)}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowInfoModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-900 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'راهنمای بالینی' : 'Clinical Guide'}
              >
                <Icon name="info" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-900 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'اشتراک‌گذاری گزارش' : 'Share Report'}
              >
                <Icon name="share" size={16} />
              </button>
            </div>
          }
        />

        {/* Dev Mode Bar */}
        {isDevAdmin && (
          <HealthDevModeBar
            mode={devMode}
            onModeChange={handleDevModeChange}
          />
        )}

        {/* Date Strip */}
        <div className="mb-4 relative">
          <DateStrip
            selectedIso={currentIso}
            onSelectIso={setCurrentIso}
            S={S}
            tone="emerald"
            icon="flame"
            title={isFa ? 'تقویم پایش چربی‌سوزی' : 'Fat Burn Calendar'}
          />
          {loading && (
            <div className="absolute -bottom-1 inset-x-3 h-0.5 bg-emerald-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full animate-pulse w-full" />
            </div>
          )}
        </div>

        {/* Unsynced Banner in Live Mode when no device connected */}
        {!fatBurnData.hasData && effectiveMode === 'live' && (
          <div className="card mb-4 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-center">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 mx-auto mb-2 flex items-center justify-center">
              <Icon name="sensors" size={22} />
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
              {isFa ? 'سنسور ضربان قلب برای محاسبه زون ۲ همگام نشده است' : 'No heart rate telemetry synced for this day'}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-3 leading-relaxed">
              {isFa
                ? 'برای تفکیک زون‌های تمرینی (زون ۲) و پایش استقامت هوازی، ساعت هوشمند یا مچ‌بند خود را به هلث کانکت متصل کنید.'
                : 'Connect your smartwatch to Google Health Connect to stream continuous heart rate and track Zone 2 endurance.'}
            </p>
            <button
              type="button"
              onClick={() => setShowConnectModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <Icon name="sparkles" size={13} />
              <span>{isFa ? 'اتصال ساعت به هلث کانکت' : 'Connect Health Connect'}</span>
            </button>
          </div>
        )}

        {/* Cards Stack */}
        <div className="space-y-4">
          <FatBurnHeroCard data={fatBurnData} />
          <FatBurnMiniMetricsRow data={fatBurnData} />
          <FatBurnAssistantCard data={fatBurnData} />
          <FatBurnZonesChartCard zones={fatBurnData.zones} hasData={fatBurnData.hasData} />
          <FatBurnTimelineCard timeline={fatBurnData.timeline} clockWindow={clockWindow} hasData={fatBurnData.hasData} />
          <FatBurnWeeklyChartCard weekly={fatBurnData.weekly} hasData={fatBurnData.hasData} />
          <FatBurnEducationalCard />
        </div>

      {/* Modals */}
      <FatBurnShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        data={fatBurnData}
        onCopySuccess={() => toast(isFa ? 'گزارش چربی‌سوزی کپی شد' : 'Report copied')}
      />

      <FatBurnInfoModal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(false)}
      />

      {showConnectModal && (
        <HealthConnectModalSheet
          isOpen={showConnectModal}
          onClose={() => setShowConnectModal(false)}
          close={() => setShowConnectModal(false)}
        />
      )}
    </div>
  )
}
