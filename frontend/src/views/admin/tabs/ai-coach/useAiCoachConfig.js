import { useEffect, useState, useCallback } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { PROVIDER_METAS } from './ai-provider-metas.js'

const DEFAULT_TIER_LIMITS = {
  basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
  plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
  premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true },
}

const DEFAULT_PLAN_TIERS = [
  { id: 'basic', titleFa: 'پایه (رایگان)', titleEn: 'Basic', monthlyPrice: 0, badgeFa: 'رایگان' },
  { id: 'plus', titleFa: 'پلاس (پولی)', titleEn: 'Plus', monthlyPrice: 99000, badgeFa: 'پیشنهادی' },
  { id: 'premium', titleFa: 'پریمیوم (VIP)', titleEn: 'Premium', monthlyPrice: 249000, badgeFa: 'ویژه' },
]

const DEFAULT_GUARDRAILS = {
  medicalDisclaimer: true,
  antiDopingFilter: true,
  contextTurnsLimit: 10,
  rateLimitPerMinute: 30,
  prohibitedKeywords: ['ناندرولون', 'استروئید', 'تستوسترون بدون نسخه', 'سوماتروپین', 'کلنبترول', 'محرک غیرمجاز'],
}

const DEFAULT_USER_ACCESS_RULES = {
  betaMode: true,
  tierProviders: {
    basic: 'gonka',
    plus: 'gonka',
    premium: 'gonka'
  },
  specialUsers: [
    {
      userId: 'shayan',
      provider: 'gonka',
      dailyMessageCap: 500,
      maxTokens: 4096,
      model: 'deepseek-ai/DeepSeek-V4-Flash-0731',
      note: 'دسترسی اختصاصی توسعه‌دهنده به API گون‌کا'
    }
  ]
}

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

  // Tier Limits State (keyed by tier id)
  const [tierLimits, setTierLimits] = useState(DEFAULT_TIER_LIMITS)
  const [planTiers, setPlanTiers] = useState(DEFAULT_PLAN_TIERS)
  const [stats, setStats] = useState({
    totalRequestsToday: 0,
    tokensConsumedToday: 0,
    activeUsersToday: 0,
    cacheHitRate: 0,
    avgLatencyMs: 0,
    tierBreakdown: {},
  })

  // System Prompts & Parameters
  const [systemPrompts, setSystemPrompts] = useState({
    activePreset: 'default',
    customPrompt: '',
  })
  const [maxTokens, setMaxTokens] = useState(2048)
  const [temperature, setTemperature] = useState(0.7)
  const [dailyCap, setDailyCap] = useState(50)
  const [allowGuestAi, setAllowGuestAi] = useState(true)
  const [streamEnabled, setStreamEnabled] = useState(true)
  const [fallbackProvider, setFallbackProvider] = useState('thk')

  // Advanced Guardrails & Safety Policies
  const [guardrails, setGuardrails] = useState(DEFAULT_GUARDRAILS)

  // Subscription Tier Providers & Whitelisted Special Users
  const [userAccessRules, setUserAccessRules] = useState(DEFAULT_USER_ACCESS_RULES)

  // Circuit Breaker Metrics
  const [circuitBreaker, setCircuitBreaker] = useState({})
  const [resettingCircuit, setResettingCircuit] = useState(false)

  // Interactive Sandbox Playground
  const [sandboxLoading, setSandboxLoading] = useState(false)
  const [sandboxResult, setSandboxResult] = useState(null)

  const loadConfig = useCallback(async () => {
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
        setStreamEnabled(res.config.streamEnabled ?? true)
        setFallbackProvider(res.config.fallbackProvider || 'thk')

        if (res.config.tierLimits) {
          setTierLimits(prev => ({ ...prev, ...res.config.tierLimits }))
        }
        if (res.config.systemPrompts) {
          setSystemPrompts(res.config.systemPrompts)
        }
        if (res.config.guardrails) {
          setGuardrails(prev => ({ ...prev, ...res.config.guardrails }))
        }
        if (res.config.userAccessRules) {
          setUserAccessRules({
            betaMode: res.config.userAccessRules.betaMode !== undefined ? !!res.config.userAccessRules.betaMode : true,
            tierProviders: {
              ...DEFAULT_USER_ACCESS_RULES.tierProviders,
              ...(res.config.userAccessRules.tierProviders || {})
            },
            specialUsers: Array.isArray(res.config.userAccessRules.specialUsers)
              ? res.config.userAccessRules.specialUsers
              : DEFAULT_USER_ACCESS_RULES.specialUsers
          })
        }
      }

      if (res?.circuitBreaker) {
        setCircuitBreaker(res.circuitBreaker)
      }
      if (res?.planTiers && Array.isArray(res.planTiers) && res.planTiers.length > 0) {
        setPlanTiers(res.planTiers)
      }
      if (res?.stats) {
        setStats(res.stats)
      }
    } catch (err) {
      toast(err.message || 'خطا در دریافت تنظیمات هوش مصنوعی')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  const handleSelectProvider = (provId) => {
    setSelectedProvider(provId)
    setTestResult(null)
    const pData = config?.providers?.[provId] || {}
    setCurrentKey(pData.key || '')
    setCurrentBaseUrl(pData.baseUrl || PROVIDER_METAS[provId]?.defaultBaseUrl || '')
    setCurrentModel(pData.model || PROVIDER_METAS[provId]?.defaultModel || '')
  }

  const handlePasteKey = async () => {
    try {
      if (navigator?.clipboard?.readText) {
        const text = await navigator.clipboard.readText()
        if (text && text.trim()) {
          setCurrentKey(text.trim())
          toast('کلید با موفقیت از کلیپ‌بورد جای‌گذاری شد')
        }
      }
    } catch {
      toast('دسترسی به کلیپ‌بورد امکان‌پذیر نیست؛ لطفاً دستی وارد کنید')
    }
  }

  const updateTierLimit = (tierId, field, value) => {
    setTierLimits(prev => ({
      ...prev,
      [tierId]: {
        ...(prev[tierId] || {}),
        [field]: value,
      },
    }))
  }

  const updateGuardrails = (field, value) => {
    setGuardrails(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const addProhibitedKeyword = (keyword) => {
    if (!keyword || !keyword.trim()) return
    const kw = keyword.trim()
    setGuardrails(prev => ({
      ...prev,
      prohibitedKeywords: prev.prohibitedKeywords.includes(kw) ? prev.prohibitedKeywords : [...prev.prohibitedKeywords, kw]
    }))
  }

  const removeProhibitedKeyword = (keyword) => {
    setGuardrails(prev => ({
      ...prev,
      prohibitedKeywords: prev.prohibitedKeywords.filter(k => k !== keyword)
    }))
  }

  const updateTierProvider = (tierId, provider) => {
    setUserAccessRules(prev => ({
      ...prev,
      tierProviders: {
        ...(prev?.tierProviders || {}),
        [tierId]: provider
      }
    }))
  }

  const updateBetaMode = async (enabled) => {
    const updated = {
      ...(userAccessRules || {}),
      betaMode: !!enabled
    }
    setUserAccessRules(updated)
    try {
      await api('/api/admin/ai/config', {
        method: 'POST',
        body: JSON.stringify({
          config: {
            userAccessRules: updated
          }
        })
      })
      toast(enabled ? 'حالت بتا فعال شد (محدود به ادمین و کاربران مجاز) ✅' : 'حالت بتا غیرفعال شد (دسترسی عمومی فعال است) 🌐')
    } catch (err) {
      toast(err.message || 'خطا در ذخیره وضعیت بتا')
    }
  }

  const addSpecialUser = ({ userId, provider = 'gonka', dailyMessageCap = 500, maxTokens = 4096, model = 'deepseek-ai/DeepSeek-V4-Flash-0731', note = '' }) => {
    if (!userId || !userId.trim()) return
    const cleanId = userId.trim()
    setUserAccessRules(prev => {
      const existing = prev?.specialUsers || []
      const filtered = existing.filter(u => u.userId !== cleanId)
      return {
        ...prev,
        specialUsers: [
          ...filtered,
          {
            userId: cleanId,
            provider,
            dailyMessageCap: Number(dailyMessageCap) || 500,
            maxTokens: Number(maxTokens) || 4096,
            model: model || 'deepseek-ai/DeepSeek-V4-Flash-0731',
            note: note.trim()
          }
        ]
      }
    })
  }

  const removeSpecialUser = (userId) => {
    setUserAccessRules(prev => ({
      ...prev,
      specialUsers: (prev?.specialUsers || []).filter(u => u.userId !== userId)
    }))
  }

  const updateSpecialUser = (userId, field, value) => {
    setUserAccessRules(prev => ({
      ...prev,
      specialUsers: (prev?.specialUsers || []).map(u => {
        if (u.userId === userId) {
          return {
            ...u,
            [field]: (field === 'dailyMessageCap' || field === 'maxTokens') ? Number(value) || 0 : value
          }
        }
        return u
      })
    }))
  }

  const handleResetCircuitBreaker = async (provider = 'all') => {
    setResettingCircuit(true)
    try {
      const res = await api('/api/admin/ai/circuit-reset', {
        method: 'POST',
        body: JSON.stringify({ provider })
      })
      if (res?.circuitBreaker) {
        setCircuitBreaker(res.circuitBreaker)
      }
      toast(provider === 'all' ? 'مدار تمامی ارائه‌دهنده‌ها با موفقیت بازنشانی شد 🔄' : `مدار ارائه‌دهنده ${provider} بازنشانی شد 🔄`)
    } catch (err) {
      toast(err.message || 'خطا در بازنشانی مدار سرکیت‌بریکر')
    } finally {
      setResettingCircuit(false)
    }
  }

  const handleRunSandbox = async ({ prompt, simulatedTier, provider, temperature: customTemp }) => {
    if (!prompt || !prompt.trim()) {
      toast('لطفاً متن پرامپت را وارد کنید')
      return
    }
    setSandboxLoading(true)
    setSandboxResult(null)
    try {
      const res = await api('/api/admin/ai/sandbox', {
        method: 'POST',
        body: JSON.stringify({
          prompt: prompt.trim(),
          simulatedTier: simulatedTier || 'basic',
          provider: provider || selectedProvider,
          temperature: customTemp !== undefined ? Number(customTemp) : Number(temperature),
        })
      })
      if (res?.ok) {
        setSandboxResult(res)
        toast('پاسخ آزمایشی دستیار دریافت شد ⚡')
      } else {
        toast(res?.error || 'خطا در اجرای آزمایشی')
      }
    } catch (err) {
      toast(err.message || 'خطا در اجرای سندباکس')
    } finally {
      setSandboxLoading(false)
    }
  }

  const handleTestConnection = async (testPrompt = null) => {
    setTesting(true)
    setTestResult(null)
    const startTime = performance.now()
    try {
      const payload = {
        provider: selectedProvider,
        key: currentKey.trim(),
        baseUrl: currentBaseUrl.trim(),
        model: currentModel.trim(),
        prompt: testPrompt || 'پاسخ کوتاه تستی به عنوان مربی هوشمند بیوپاد.',
      }

      const res = await api('/api/admin/ai/test', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      const elapsed = Math.round(performance.now() - startTime)
      if (res?.ok) {
        setTestResult({
          ok: true,
          latencyMs: res.latencyMs || elapsed,
          tokens: res.tokensUsed || 32,
          preview: res.responsePreview || res.reply || 'ارتباط با موفقیت برقرار شد.',
          msg: `ارتباط با سرویس ${PROVIDER_METAS[selectedProvider].nameFa} با موفقیت برقرار شد (${toPersianDigits(elapsed)} میلی‌ثانیه)`,
        })
        toast('اتصال آزمایشی با موفقیت برقرار شد ✅')
      } else {
        setTestResult({
          ok: false,
          error: res?.error || 'خطای نامشخص در تست اتصال',
        })
        toast('خطا در آزمون اتصال به ارائه‌دهنده ❌')
      }
    } catch (err) {
      setTestResult({
        ok: false,
        error: err.message || 'خطای شبکه یا مسدود شدن توسط فایروال',
      })
      toast('خطا در تست اتصال به سرور هوش مصنوعی')
    } finally {
      setTesting(false)
    }
  }

  const handleSaveConfig = async (setAsActive = false) => {
    setSaving(true)
    try {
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
          tierLimits,
          guardrails,
          userAccessRules,
          systemPrompts,
          maxTokens: Number(maxTokens),
          temperature: Number(temperature),
          dailyCapPerUser: Number(dailyCap),
          allowGuestAi: !!allowGuestAi,
          streamEnabled: !!streamEnabled,
          fallbackProvider,
        },
      }

      const res = await api('/api/admin/ai/config', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (res?.config) {
        setConfig(res.config)
        if (res.config.tierLimits) {
          setTierLimits(res.config.tierLimits)
        }
        if (res.config.guardrails) {
          setGuardrails(res.config.guardrails)
        }
        if (res.config.userAccessRules) {
          setUserAccessRules(res.config.userAccessRules)
        }
        toast(setAsActive
          ? `کلید ذخیره شد و موتور «${PROVIDER_METAS[selectedProvider].nameFa}» به عنوان فعال انتخاب شد ✅`
          : 'تنظیمات و محدودیت‌های هوش مصنوعی با موفقیت ذخیره شد ✅')
      }
    } catch (err) {
      toast(err.message || 'خطا در ذخیره‌سازی تنظیمات')
    } finally {
      setSaving(false)
    }
  }

  const activeMeta = PROVIDER_METAS[config?.activeProvider || 'gemini'] || PROVIDER_METAS.gemini
  const selectedMeta = PROVIDER_METAS[selectedProvider] || PROVIDER_METAS.gemini

  return {
    config, loading, selectedProvider, showKey, setShowKey, testing, testResult, saving,
    showLegacyWizard, setShowLegacyWizard,
    currentKey, setCurrentKey, currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel,
    tierLimits, setTierLimits, updateTierLimit, planTiers, stats,
    systemPrompts, setSystemPrompts,
    maxTokens, setMaxTokens, temperature, setTemperature, dailyCap, setDailyCap,
    allowGuestAi, setAllowGuestAi, streamEnabled, setStreamEnabled,
    fallbackProvider, setFallbackProvider,
    guardrails, updateGuardrails, addProhibitedKeyword, removeProhibitedKeyword,
    userAccessRules, setUserAccessRules, updateBetaMode, updateTierProvider, addSpecialUser, removeSpecialUser, updateSpecialUser,
    circuitBreaker, resettingCircuit, handleResetCircuitBreaker,
    sandboxLoading, sandboxResult, handleRunSandbox,
    activeMeta, selectedMeta,
    handleSelectProvider, handlePasteKey, handleTestConnection, handleSaveConfig,
    reload: loadConfig,
  }
}
