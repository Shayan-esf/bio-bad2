import React from 'react'
import { useUI } from '@store/ui/useUI.js'
import { useAiCoachConfig } from './ai-coach/useAiCoachConfig.js'
import AiEngineHeader from './ai-coach/AiEngineHeader.jsx'
import AiProviderGrid from './ai-coach/AiProviderGrid.jsx'
import AiProviderConfigBox from './ai-coach/AiProviderConfigBox.jsx'
import AiQuotaSettings from './ai-coach/AiQuotaSettings.jsx'
import AiLegacyWizardCard from './ai-coach/AiLegacyWizardCard.jsx'

export default function AdminAiCoachTab() {
  const toast = useUI(s => s.toast)
  const {
    config, selectedProvider, showKey, setShowKey, testing, testResult, saving,
    showLegacyWizard, setShowLegacyWizard,
    currentKey, setCurrentKey, currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel,
    maxTokens, setMaxTokens, temperature, setTemperature, dailyCap, setDailyCap,
    allowGuestAi, setAllowGuestAi,
    activeMeta, selectedMeta,
    handleSelectProvider, handlePasteKey, handleTestConnection, handleSaveConfig,
  } = useAiCoachConfig({ toast })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Overview & Current Active Engine Header */}
      <AiEngineHeader activeMeta={activeMeta} />

      {/* 2. Provider Selection Tabs Grid */}
      <AiProviderGrid
        config={config}
        selectedProvider={selectedProvider}
        onSelect={handleSelectProvider}
      />

      {/* 3. API Key & Endpoint Configuration Box for Selected Provider */}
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

      {/* 4. Global AI Quota & Limits Settings */}
      <AiQuotaSettings
        maxTokens={maxTokens}
        setMaxTokens={setMaxTokens}
        dailyCap={dailyCap}
        setDailyCap={setDailyCap}
        temperature={temperature}
        setTemperature={setTemperature}
        allowGuestAi={allowGuestAi}
        setAllowGuestAi={setAllowGuestAi}
        onSave={handleSaveConfig}
      />

      {/* 5. Legacy Advanced Engine Wizard Toggle */}
      <AiLegacyWizardCard
        showLegacyWizard={showLegacyWizard}
        setShowLegacyWizard={setShowLegacyWizard}
      />
    </div>
  )
}
