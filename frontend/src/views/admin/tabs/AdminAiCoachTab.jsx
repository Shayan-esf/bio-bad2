import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'
import AdminCoach from '../AdminCoach.jsx'

const PROVIDER_METAS = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    nameFa: 'گوگل جمینای (Gemini)',
    tagFa: 'سریع و پایدار',
    color: '#0284c7',
    defaultBaseUrl: 'http://127.0.0.1:30128/v1',
    officialBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-3.8-flash-low',
    popularModels: ['gemini-3.8-flash-low', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    keyPrefix: 'AIzaSy... یا sk-...',
    keyPlaceholder: 'sk-96937840db2cb11f-...',
  },
  openai: {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    nameFa: 'اوپن‌ای‌آی (GPT-4o)',
    tagFa: 'استاندارد جهانی',
    color: '#10b981',
    defaultBaseUrl: 'https://api.openai.com/v1',
    officialBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    popularModels: ['gpt-4o-mini', 'gpt-4o', 'o3-mini'],
    keyPrefix: 'sk-proj-...',
    keyPlaceholder: 'sk-proj-xxxxxxxxxxxxxxxxxxxx',
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic Claude',
    nameFa: 'آنتروپیک کلود (Claude 3.5)',
    tagFa: 'استدلال فوق‌العاده',
    color: '#d97706',
    defaultBaseUrl: 'https://api.anthropic.com',
    officialBaseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-3-5-sonnet-20241022',
    popularModels: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'],
    keyPrefix: 'sk-ant-...',
    keyPlaceholder: 'sk-ant-api03-xxxxxxxxxxxx',
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek AI',
    nameFa: 'دیپ‌سیک (DeepSeek V3 / R1)',
    tagFa: 'قدرتمند و اقتصادی',
    color: '#6366f1',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    officialBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    popularModels: ['deepseek-chat', 'deepseek-reasoner'],
    keyPrefix: 'sk-...',
    keyPlaceholder: 'sk-xxxxxxxxxxxxxxxxxxxxxxxx',
  },
  thk: {
    id: 'thk',
    name: 'TokenHarbor AI',
    nameFa: 'توکن‌هاربر (TokenHarbor)',
    tagFa: 'هاب اختصاصی ایران',
    color: '#8b5cf6',
    defaultBaseUrl: 'https://tokenharbor.ai/v1',
    officialBaseUrl: 'https://tokenharbor.ai/v1',
    defaultModel: 'deepseek-chat',
    popularModels: ['deepseek-chat', 'deepseek-reasoner', 'llama-3.3-70b-instruct'],
    keyPrefix: 'thk_live_...',
    keyPlaceholder: 'thk_live_xxxxxxxxxxxxxxxxxxxx',
  },
  custom: {
    id: 'custom',
    name: 'Custom / Ollama Local',
    nameFa: 'اولاما محلی / سرور شخصی',
    tagFa: 'آفلاین و امن',
    color: '#64748b',
    defaultBaseUrl: 'http://localhost:11434/v1',
    officialBaseUrl: 'http://localhost:11434/v1',
    defaultModel: 'llama3.2',
    popularModels: ['llama3.2', 'qwen2.5:7b', 'mistral', 'deepseek-r1:8b'],
    keyPrefix: 'اختیاری (None/Key)',
    keyPlaceholder: 'در صورت نیاز کلید را وارد کنید',
  },
}

export default function AdminAiCoachTab() {
  const toast = useUI(s => s.toast)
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Overview & Current Active Engine Header */}
      <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #8b5cf6, var(--acc))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(139, 92, 246, 0.35)',
              }}
            >
              <Icon name="sparkles" size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>موتور هوش مصنوعی و کلیدهای API</h2>
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: '#059669',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  سرویس متصل
                </span>
              </div>
              <div className="adm-lead" style={{ margin: '4px 0 0' }}>
                تنظیم کلیدهای دسترسی (Gemini، OpenAI، Claude، DeepSeek، TokenHarbor)، پینگ زنده و سقف مصرف کاربران.
              </div>
            </div>
          </div>

          {/* Current Active Engine Badge */}
          <div
            style={{
              padding: '8px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: `1.5px solid ${activeMeta?.color || 'var(--acc)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10.5, color: 'var(--label-3)' }}>ارائه‌دهنده فعال کل سیستم</div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)', marginTop: 1 }}>
                {activeMeta?.nameFa}
              </div>
            </div>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 99,
                background: activeMeta?.color || 'var(--green)',
                boxShadow: `0 0 10px ${activeMeta?.color || 'var(--green)'}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. Provider Selection Tabs Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
        {Object.entries(PROVIDER_METAS).map(([key, meta]) => {
          const isSelected = selectedProvider === key
          const isActive = config?.activeProvider === key
          const hasKey = !!config?.providers?.[key]?.key

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectProvider(key)}
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                background: isSelected ? 'var(--surface)' : 'var(--surface-2)',
                border: isSelected ? `2px solid ${meta.color}` : '1px solid var(--sep)',
                textAlign: 'right',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 8,
                boxShadow: isSelected ? `0 4px 18px color-mix(in srgb, ${meta.color} 25%, transparent)` : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 99,
                    background: hasKey ? 'var(--green)' : 'var(--label-3)',
                  }}
                  title={hasKey ? 'کلید ذخیره شده است' : 'فاقد کلید'}
                />
                {isActive && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 6,
                      background: 'var(--acc)',
                      color: '#fff',
                    }}
                  >
                    فعال روی سرور
                  </span>
                )}
              </div>

              <div>
                <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>{meta.nameFa}</div>
                <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>{meta.tagFa}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* 3. API Key & Endpoint Configuration Box for Selected Provider */}
      <div className="card" style={{ margin: 0, padding: 22, borderTop: `4px solid ${selectedMeta.color}` }}>
        <div className="row between" style={{ marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16 }}>
              پیکربندی کلید و دسترسی: {selectedMeta.nameFa}
            </h3>
            <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
              کلید وارد شده در سرور به صورت ایمن نگهداری شده و در ارتباط‌های هوش مصنوعی مربی و چت استفاده می‌شود.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {config?.providers?.[selectedProvider]?.key && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 8,
                  background: 'rgba(16, 185, 129, 0.12)',
                  color: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Icon name="check" size={13} />
                <span>کلید فعال در پایگاه داده</span>
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* API Key Input */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                کلید دسترسی (API Key)
              </label>
              <div style={{ display: 'flex', gap: 10, fontSize: 11.5 }}>
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  style={{ background: 'transparent', border: 0, color: 'var(--acc)', cursor: 'pointer', fontWeight: 700 }}
                >
                  {showKey ? 'مخفی کردن کلید' : 'نمایش کلید'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText()
                      if (text) {
                        setCurrentKey(text.trim())
                        toast('کلید از کلیپ‌بورد الصاق شد.')
                      }
                    } catch {}
                  }}
                  style={{ background: 'transparent', border: 0, color: 'var(--label-2)', cursor: 'pointer' }}
                >
                  الصاق از کلیپ‌بورد
                </button>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <input
                type={showKey ? 'text' : 'password'}
                value={currentKey}
                onChange={e => setCurrentKey(e.target.value)}
                placeholder={selectedMeta.keyPlaceholder}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontFamily: 'monospace',
                  fontSize: 13,
                  direction: 'ltr',
                  letterSpacing: '0.04em',
                }}
              />
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
              فرمت مورد انتظار: {selectedMeta.keyPrefix}
            </div>
          </div>

          {/* Base URL & Model */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                  آدرس پایه سرور (Base URL)
                </label>
                <button
                  type="button"
                  onClick={() => setCurrentBaseUrl(selectedMeta.officialBaseUrl)}
                  style={{ background: 'transparent', border: 0, color: 'var(--acc)', fontSize: 11, cursor: 'pointer' }}
                >
                  تنظیم پیش‌فرض رسمی
                </button>
              </div>
              <input
                type="text"
                value={currentBaseUrl}
                onChange={e => setCurrentBaseUrl(e.target.value)}
                placeholder={selectedMeta.defaultBaseUrl}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  direction: 'ltr',
                  fontSize: 13,
                  fontFamily: 'monospace',
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                  شناسه مدل (Model Name)
                </label>
              </div>
              <input
                type="text"
                value={currentModel}
                onChange={e => setCurrentModel(e.target.value)}
                placeholder={selectedMeta.defaultModel}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  direction: 'ltr',
                  fontSize: 13,
                  fontFamily: 'monospace',
                }}
              />
            </div>
          </div>

          {/* Popular Model Quick Chips */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: 'var(--label-3)' }}>مدل‌های پیشنهادی:</span>
            {selectedMeta.popularModels.map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setCurrentModel(m)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 6,
                  border: '1px solid var(--sep)',
                  background: currentModel === m ? selectedMeta.color : 'var(--surface-2)',
                  color: currentModel === m ? '#fff' : 'var(--label-2)',
                  fontSize: 11,
                  fontFamily: 'monospace',
                  cursor: 'pointer',
                }}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Test Connection Result Box */}
          {testResult && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                background: testResult.ok ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                border: `1.5px solid ${testResult.ok ? '#059669' : '#dc2626'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 13, color: testResult.ok ? '#059669' : '#dc2626' }}>
                  <Icon name={testResult.ok ? 'check' : 'warning'} size={16} />
                  <span>{testResult.ok ? 'اتصال با موفقیت برقرار شد!' : 'خطا در ارتباط با ارائه‌دهنده'}</span>
                </div>
                {testResult.latencyMs && (
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
                    پینگ: {toPersianDigits(testResult.latencyMs)} میلی‌ثانیه
                  </span>
                )}
              </div>

              <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.5 }}>
                {testResult.ok ? (
                  <>
                    <strong>پاسخ نمونه:</strong> «{testResult.reply}»
                    {testResult.model && <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>مدل گزارش‌شده: {testResult.model}</div>}
                  </>
                ) : (
                  testResult.error
                )}
              </div>
            </div>
          )}

          {/* Action Buttons: Test Connection & Save */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="btn"
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
              }}
            >
              <Icon name="activity" size={15} />
              <span>{testing ? 'درحال ارسال پینگ...' : 'تست زنده اتصال (Ping Test)'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveConfig(false)}
              disabled={saving}
              className="btn"
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
              }}
            >
              <span>{saving ? 'درحال ذخیره...' : 'ذخیره کلید برای این ارائه‌دهنده'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveConfig(true)}
              disabled={saving}
              className="btn primary"
              style={{
                padding: '10px 22px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
                background: selectedMeta.color,
                color: '#ffffff',
                border: 0,
              }}
            >
              <Icon name="sparkles" size={15} />
              <span>انتخاب به عنوان موتور فعال سراسری</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Global AI Quota & Limits Settings */}
      <div className="card" style={{ margin: 0, padding: 22 }}>
        <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>تنظیمات سقف مصرف و سیاست‌های هوش مصنوعی</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              حداکثر طول پاسخ (Max Tokens)
            </label>
            <select
              value={maxTokens}
              onChange={e => setMaxTokens(Number(e.target.value))}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="1024">۱۰۲۴ توکن (پاسخ‌های کوتاه و سریع)</option>
              <option value="2048">۲۰۴۸ توکن (پیش‌فرض متوازن)</option>
              <option value="4096">۴۰۹۶ توکن (تحلیل‌های بسیار مفصل)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              سقف پیام روزانه هر کاربر
            </label>
            <select
              value={dailyCap}
              onChange={e => setDailyCap(Number(e.target.value))}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="20">۲۰ پیام در روز</option>
              <option value="50">۵۰ پیام در روز (پیش‌فرض)</option>
              <option value="100">۱۰۰ پیام در روز</option>
              <option value="0">نامحدود (بدون سقف)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              دمای پاسخ (Temperature)
            </label>
            <select
              value={temperature}
              onChange={e => setTemperature(Number(e.target.value))}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="0.2">۰.۲ (بسیار دقیق و متمرکز بر مقالات)</option>
              <option value="0.7">۰.۷ (تعادل بهینه بین دانش و لحن دوستانه)</option>
              <option value="1.0">۱.۰ (پاسخ‌های خلاقانه و متنوع)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 14, marginTop: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
            <input
              type="checkbox"
              checked={allowGuestAi}
              onChange={e => setAllowGuestAi(e.target.checked)}
            />
            <span>اجازه استفاده آزمایشی از هوش مصنوعی برای کاربران رایگان و مهمان</span>
          </label>

          <button
            type="button"
            onClick={() => handleSaveConfig(false)}
            className="btn"
            style={{ padding: '8px 16px', borderRadius: 10, fontSize: 12.5, fontWeight: 700 }}
          >
            ذخیره سقف و سیاست‌ها
          </button>
        </div>
      </div>

      {/* 5. Legacy Advanced Engine Wizard Toggle */}
      <div className="card" style={{ margin: 0, padding: '14px 18px' }}>
        <div className="row between">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon name="wrench" size={16} style={{ color: 'var(--label-3)' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
                ویزارد و لاگ‌های سطح پایین جاب‌های مربی (Coach Jobs & Runtime)
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                مشاهده وضعیت تفصیلی صف، مجوزهای سیستمی پروسه و لاگ خطاهای داخلی موتور.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLegacyWizard(!showLegacyWizard)}
            className="btn"
            style={{ fontSize: 12, padding: '6px 14px', borderRadius: 8 }}
          >
            {showLegacyWizard ? 'بستن ویزارد' : 'نمایش تنظیمات پیشرفته'}
          </button>
        </div>

        {showLegacyWizard && (
          <div style={{ marginTop: 16, borderTop: '1px solid var(--sep)', paddingTop: 16 }}>
            <AdminCoach />
          </div>
        )}
      </div>
    </div>
  )
}
