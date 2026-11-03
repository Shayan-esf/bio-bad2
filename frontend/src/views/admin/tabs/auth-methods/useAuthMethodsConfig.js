import { useState, useEffect } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { DEFAULT_AUTH_CONFIG } from './auth-methods-config.js'

export function useAuthMethodsConfig() {
  const toast = useUI(s => s.toast)
  const [config, setConfig] = useState(DEFAULT_AUTH_CONFIG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadConfig = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/auth-methods')
      if (res?.config) {
        setConfig({
          ...DEFAULT_AUTH_CONFIG,
          ...res.config,
        })
      }
    } catch (err) {
      toast(err.message || 'خطا در دریافت تنظیمات روش‌های ورود')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConfig()
  }, [])

  const handleToggle = (key) => {
    setConfig(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        enabled: !prev[key]?.enabled,
      },
    }))
  }

  const handleFieldChange = (key, field, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const res = await api('/api/admin/auth-methods', {
        method: 'POST',
        body: JSON.stringify({ config }),
      })
      if (res?.ok) {
        toast('تنظیمات روش‌های ورود و احراز هویت با موفقیت ذخیره شد ✅')
        if (res.config) setConfig(res.config)
      }
    } catch (err) {
      toast(err.message || 'خطا در ذخیره‌سازی تنظیمات')
    } finally {
      setSaving(false)
    }
  }

  const activeCount = Object.values(config).filter(v => v?.enabled).length

  return {
    config,
    loading,
    saving,
    handleToggle,
    handleFieldChange,
    handleSave,
    activeCount,
  }
}