import React from 'react'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { useAiCoachConfig } from './ai-coach/useAiCoachConfig.js'
import AiEngineHeader from './ai-coach/AiEngineHeader.jsx'
import AiLiveAnalyticsCard from './ai-coach/AiLiveAnalyticsCard.jsx'
import AiCostEstimatorCard from './ai-coach/AiCostEstimatorCard.jsx'
import AiTierLimitsCard from './ai-coach/AiTierLimitsCard.jsx'
import AiUserAccessRoutingCard from './ai-coach/AiUserAccessRoutingCard.jsx'
import AiProviderGrid from './ai-coach/AiProviderGrid.jsx'
import AiProviderConfigBox from './ai-coach/AiProviderConfigBox.jsx'
import AiFailoverCircuitCard from './ai-coach/AiFailoverCircuitCard.jsx'
import AiGuardrailsCard from './ai-coach/AiGuardrailsCard.jsx'
import AiPromptAndParametersCard from './ai-coach/AiPromptAndParametersCard.jsx'
import AiSandboxPlaygroundCard from './ai-coach/AiSandboxPlaygroundCard.jsx'
import AiLegacyWizardCard from './ai-coach/AiLegacyWizardCard.jsx'

export default function AdminAiCoachTab() {
  const toast = useUI(s => s.toast)
  const {
    config, loading, selectedProvider, showKey, setShowKey, testing, testResult, saving,
    showLegacyWizard, setShowLegacyWizard,
    currentKey, setCurrentKey, currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel,
    tierLimits, updateTierLimit, planTiers, stats,
    userAccessRules, updateBetaMode, updateTierProvider, addSpecialUser, removeSpecialUser, updateSpecialUser,
    systemPrompts, setSystemPrompts,
    temperature, setTemperature,
    allowGuestAi, setAllowGuestAi, streamEnabled, setStreamEnabled,
    fallbackProvider, setFallbackProvider,
    guardrails, updateGuardrails, addProhibitedKeyword, removeProhibitedKeyword,
    circuitBreaker, resettingCircuit, handleResetCircuitBreaker,
    sandboxLoading, sandboxResult, handleRunSandbox,
    activeMeta, selectedMeta,
    handleSelectProvider, handlePasteKey, handleTestConnection, handleSaveConfig,
    reload,
  } = useAiCoachConfig({ toast })

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Overview & Current Active Engine Header */}
      <AiEngineHeader activeMeta={activeMeta} />

      {/* 2. Real-Time Telemetry & Usage Analytics */}
      <AiLiveAnalyticsCard stats={stats} onRefresh={reload} />

      {/* 3. Cost & Budget Forecasting */}
      <AiCostEstimatorCard stats={stats} activeProvider={config?.activeProvider || 'gemini'} />

      {/* 4. Interactive Live AI Sandbox & Playground */}
      <AiSandboxPlaygroundCard
        onRunSandbox={handleRunSandbox}
        loading={sandboxLoading}
        result={sandboxResult}
        selectedProvider={selectedMeta?.nameFa}
      />

      {/* 5. Subscription Tier Quotas & Token Credit Management (Auto-synced with tiers) */}
      <AiTierLimitsCard
        tierLimits={tierLimits}
        planTiers={planTiers}
        updateTierLimit={updateTierLimit}
      />

      {/* 6. Dynamic Tier Provider Routing & Special Users Quota Whitelist */}
      <AiUserAccessRoutingCard
        planTiers={planTiers}
        userAccessRules={userAccessRules}
        updateBetaMode={updateBetaMode}
        updateTierProvider={updateTierProvider}
        addSpecialUser={addSpecialUser}
        removeSpecialUser={removeSpecialUser}
        updateSpecialUser={updateSpecialUser}
      />

      {/* 7. Failover & Circuit Breaker Controls */}
      <AiFailoverCircuitCard
        circuitBreaker={circuitBreaker}
        fallbackProvider={fallbackProvider}
        onUpdateFallback={setFallbackProvider}
        onResetCircuit={handleResetCircuitBreaker}
        resetting={resettingCircuit}
      />

      {/* 7. Safety Guardrails & Anti-Doping Policy */}
      <AiGuardrailsCard
        guardrails={guardrails}
        onUpdateGuardrails={updateGuardrails}
        onAddKeyword={addProhibitedKeyword}
        onRemoveKeyword={removeProhibitedKeyword}
      />

      {/* 8. Provider Selection Grid */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
          انتخاب ارائه‌دهنده سرویس هوش مصنوعی جهت پیکربندی:
        </div>
        <AiProviderGrid
          config={config}
          selectedProvider={selectedProvider}
          onSelect={handleSelectProvider}
        />
      </div>

      {/* 9. API Key, Model & Endpoint Configuration Box */}
      <AiProviderConfigBox
        config={config}
        selectedMeta={selectedMeta}
        selectedProvider={selectedProvider}
        showKey={showKey}
        setShowKey={setShowKey}
        currentKey={currentKey}
        setCurrentKey={setCurrentKey}
        onPasteKey={handlePasteKey}
        currentBaseUrl={currentBaseUrl}
        setCurrentBaseUrl={setCurrentBaseUrl}
        currentModel={currentModel}
        setCurrentModel={setCurrentModel}
        testResult={testResult}
        testing={testing}
        saving={saving}
        onTest={handleTestConnection}
        onSave={handleSaveConfig}
      />

      {/* 10. System Prompts & Global Parameters */}
      <AiPromptAndParametersCard
        systemPrompts={systemPrompts}
        setSystemPrompts={setSystemPrompts}
        temperature={temperature}
        setTemperature={setTemperature}
        streamEnabled={streamEnabled}
        setStreamEnabled={setStreamEnabled}
        allowGuestAi={allowGuestAi}
        setAllowGuestAi={setAllowGuestAi}
      />

      {/* 11. Advanced Debugging & Background Job Logs */}
      <AiLegacyWizardCard
        showLegacyWizard={showLegacyWizard}
        setShowLegacyWizard={setShowLegacyWizard}
      />

      {/* 12. Sticky Action Save Bar */}
      <div className="sticky bottom-4 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>تغییرات به صورت آنی پس از ذخیره بر تمام ماژول‌ها و دستیار ورزشی اعمال می‌شوند.</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-all"
          >
            <Icon name="refresh-cw" size={13} className={loading ? 'animate-spin' : ''} />
            <span>بارگذاری مجدد</span>
          </button>

          <button
            type="button"
            onClick={() => handleSaveConfig(false)}
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-xs font-bold shadow-md shadow-indigo-600/25 cursor-pointer transition-all disabled:opacity-50"
          >
            <Icon name="check" size={15} />
            <span>{saving ? 'درحال ذخیره‌سازی...' : 'ذخیره تمامی تنظیمات هوش مصنوعی'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
