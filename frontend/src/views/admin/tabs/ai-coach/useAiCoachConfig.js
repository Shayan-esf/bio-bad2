import { useEffect, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { PROVIDER_METAS } from './ai-provider-metas.js'

export function useAiCoachConfig({ toast }) {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedProvider, setSelectedProvider] = useState('gemini')
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [showLegacyWizard, setShowLegacyWizard] = useState(false)

  // Current form inputs for the selected provider
  const [currentKey, setCurrentKey] = useState('')
  const [currentBaseUrl, setCurrentBaseUrl] = useState('')
  const [currentModel, setCurrentModel] = useState('')

  // Global settings
  const [maxTokens, setMaxTokens] = useState(2048)
  const [temperature, setTemperature] = useState(0.7)
  const [dailyCap, setDailyCap] = useState(50)
  const [allowGuestAi, setAllowGuestAi] = useState(true)

  const loadConfig = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/ai/config')
      if (res?.config) {
        setConfig(res.config)
        const prov = res.config.activeProvider || 'gemini'
        setSelectedProvider(prov)
        const pData = res.config.providers?.[prov] || {}
        setCurrentKey(pData.key || '')
        setCurrentBaseUrl(pData.baseUrl || PROVIDER_METAS[prov]?.defaultBaseUrl || '')
        setCurrentModel(pData.model || PROVIDER_METAS[prov]?.defaultModel || '')
        setMaxTokens(res.config.maxTokens || 2048)
        setTemperature(res.config.temperature ?? 0.7)
        setDailyCap(res.config.dailyCapPerUser || 50)
        setAllowGuestAi(res.config.allowGuestAi ?? true)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری تنظیمات هوش مصنوعی')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConfig()
  }, [])

  // When switching selected provider in the tabs
  const handleSelectProvider = provKey => {
    setSelectedProvider(provKey)
    setTestResult(null)
    const pData = config?.providers?.[provKey] || {}
    const meta = PROVIDER_METAS[provKey]
    setCurrentKey(pData.key || '')
    setCurrentBaseUrl(pData.baseUrl || meta?.defaultBaseUrl || '')
    setCurrentModel(pData.model || meta?.defaultModel || '')
  }

  const handlePasteKey = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setCurrentKey(text.trim())
        toast('کلید از کلیپ‌بورد الصاق شد.')
      }
    } catch {}
  }

  const handleTestConnection = async () => {
    if (!currentKey && selectedProvider !== 'custom') {
      return toast('لطفاً ابتدا کلید API Key را وارد کنید.')
    }
    try {
      setTesting(true)
      setTestResult(null)
      const res = await api('/api/admin/ai/test', {
        method: 'POST',
        body: JSON.stringify({
          provider: selectedProvider,
          key: currentKey.trim(),
          baseUrl: currentBaseUrl.trim(),
          model: currentModel.trim(),
        }),
      })
      setTestResult(res)
      if (res.ok) {
        toast(`تست موفق! زمان پاسخ: ${toPersianDigits(res.latencyMs)} میلی‌ثانیه ✅`)
      } else {
        toast(res.error || 'خطا در برقراری ارتباط با مدل')
      }
    } catch (err) {
      setTestResult({ ok: false, error: err.message })
      toast(err.message || 'ارتباط با سرور برقرار نشد')
    } finally {
      setTesting(false)
    }
  }

  const handleSaveConfig = async (setAsActive = false) => {
    try {
      setSaving(true)
      const updatedProviders = {
        ...(config?.providers || {}),
        [selectedProvider]: {
          key: currentKey.trim(),
          baseUrl: currentBaseUrl.trim(),
          model: currentModel.trim(),
        },
      }

      const payload = {
        config: {
          activeProvider: setAsActive ? selectedProvider : (config?.activeProvider || 'gemini'),
          providers: updatedProviders,
          maxTokens: Number(maxTokens),
          temperature: Number(temperature),
          dailyCapPerUser: Number(dailyCap),
          allowGuestAi: !!allowGuestAi,
        },
      }

      const res = await api('/api/admin/ai/config', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (res?.config) {
        setConfig(res.config)
        toast(setAsActive
          ? `کلید ذخیره شد و موتور «${PROVIDER_METAS[selectedProvider].nameFa}» به عنوان ارائه‌دهنده فعال سیستم انتخاب شد ✅`
          : 'تنظیمات کلید با موفقیت ذخیره شد ✅')
      }
    } catch (err) {
      toast(err.message || 'خطا در ذخیره‌سازی کلید')
    } finally {
      setSaving(false)
    }
  }

  const activeMeta = PROVIDER_METAS[config?.activeProvider || 'gemini']
  const selectedMeta = PROVIDER_METAS[selectedProvider] || PROVIDER_METAS.gemini

  return {
    config, loading, selectedProvider, showKey, setShowKey, testing, testResult, saving,
    showLegacyWizard, setShowLegacyWizard,
    currentKey, setCurrentKey, currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel,
    maxTokens, setMaxTokens, temperature, setTemperature, dailyCap, setDailyCap,
    allowGuestAi, setAllowGuestAi,
    activeMeta, selectedMeta,
    handleSelectProvider, handlePasteKey, handleTestConnection, handleSaveConfig,
  }
}
