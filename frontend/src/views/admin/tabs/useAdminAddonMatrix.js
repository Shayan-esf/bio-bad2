import { useState, useEffect } from 'react'
import { BIOPOD_ADDONS } from '@domains/addons/lib/addons-data.js'
import { api } from '@shared/api/api.js'
import {
  getActiveModuleTiers,
  saveAdminSubscriptionConfig,
} from '@domains/subscription/lib/subscription.js'
import { confirmSheet } from '@app/sheets.jsx'

export function getTierStatusMeta(tiers) {
  if (tiers.includes('basic') && tiers.includes('plus') && tiers.includes('premium')) {
    return { label: 'رایگان برای همه پلن‌ها', badge: 'پایه (عمومی)', color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.25)' }
  }
  if (!tiers.includes('basic') && tiers.includes('plus') && tiers.includes('premium')) {
    return { label: 'پلن پلاس و پریمیوم', badge: 'پلاس به بالا', color: '#0284C7', bg: 'rgba(2, 132, 199, 0.1)', border: 'rgba(2, 132, 199, 0.25)' }
  }
  if (!tiers.includes('basic') && !tiers.includes('plus') && tiers.includes('premium')) {
    return { label: 'انحصاری پلن پریمیوم', badge: 'فقط پریمیوم', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.25)' }
  }
  if (tiers.length === 0) {
    return { label: 'غیرفعال در همه پلن‌ها', badge: 'غیرفعال', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.25)' }
  }
  const names = []
  if (tiers.includes('basic')) names.push('پایه')
  if (tiers.includes('plus')) names.push('پلاس')
  if (tiers.includes('premium')) names.push('پریمیوم')
  return {
    label: `شخصی‌سازی شده (${names.join(' + ')})`,
    badge: names.join(' + '),
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.1)',
    border: 'rgba(245, 158, 11, 0.25)',
  }
}

export function useAdminAddonMatrix({ S, update, toast }) {
  const [moduleTiers, setModuleTiers] = useState(() => getActiveModuleTiers(S) || {})
  const [dirtyAddons, setDirtyAddons] = useState(false)
  const [savingAddons, setSavingAddons] = useState(false)
  const [addonSearch, setAddonSearch] = useState('')
  const [addonTierFilter, setAddonTierFilter] = useState('all')

  useEffect(() => {
    api('/api/admin/subscriptions')
      .then(res => {
        if (res?.config?.moduleTiers) {
          setModuleTiers(res.config.moduleTiers)
          saveAdminSubscriptionConfig(update, { moduleTiers: res.config.moduleTiers })
        }
      })
      .catch(() => {})
  }, [update])

  const getEffectiveTiers = addonId => {
    if (moduleTiers[addonId] && Array.isArray(moduleTiers[addonId])) return moduleTiers[addonId]
    const addon = BIOPOD_ADDONS.find(a => a.id === addonId)
    const acc = addon?.access || 'free'
    if (acc === 'free') return ['basic', 'plus', 'premium']
    if (acc === 'plus') return ['plus', 'premium']
    return ['premium']
  }

  const handleToggleAddonTier = (addonId, tierId) => {
    const current = getEffectiveTiers(addonId)
    const next = current.includes(tierId) ? current.filter(t => t !== tierId) : [...current, tierId]
    setModuleTiers(prev => ({ ...prev, [addonId]: next }))
    setDirtyAddons(true)
  }

  const handleSetAddonPreset = (addonId, preset) => {
    let next = []
    if (preset === 'all') next = ['basic', 'plus', 'premium']
    else if (preset === 'plus') next = ['plus', 'premium']
    else if (preset === 'premium') next = ['premium']
    setModuleTiers(prev => ({ ...prev, [addonId]: next }))
    setDirtyAddons(true)
  }

  const handleSetAllAddons = preset => {
    const next = {}
    BIOPOD_ADDONS.forEach(a => {
      if (preset === 'all_free') {
        next[a.id] = ['basic', 'plus', 'premium']
      } else if (preset === 'default') {
        const acc = a.access || 'free'
        next[a.id] = acc === 'free' ? ['basic', 'plus', 'premium'] : (acc === 'plus' ? ['plus', 'premium'] : ['premium'])
      }
    })
    setModuleTiers(next)
    setDirtyAddons(true)
    toast(preset === 'all_free' ? 'همه ماژول‌ها برای تمامی پلن‌ها آزاد شدند.' : 'ماتریس به تنظیمات پیش‌فرض کارخانه بازنشانی شد.')
  }

  const handleSaveModuleTiers = async () => {
    try {
      setSavingAddons(true)
      saveAdminSubscriptionConfig(update, { moduleTiers })
      const res = await api('/api/admin/subscriptions')
      const existingConfig = res?.config || {}
      await api('/api/admin/subscriptions/save', {
        method: 'POST',
        body: JSON.stringify({ config: { ...existingConfig, moduleTiers } }),
      })
      setDirtyAddons(false)
      toast('ماتریس دسترسی پلن‌های ماژول‌ها در سرور ذخیره شد.')
    } catch (err) {
      toast('خطا در ذخیره ماتریس: ' + (err.message || 'ناموفق'))
    } finally {
      setSavingAddons(false)
    }
  }

  const handleResetModuleTiers = () => {
    confirmSheet({
      title: 'بازنشانی ماتریس ماژول‌ها به پیش‌فرض؟',
      message: 'سطح دسترسی تمام ماژول‌ها به مقادیر پیش‌فرض کارخانه بازمی‌گردد.',
      confirmText: 'بازنشانی به پیش‌فرض',
      danger: true,
      onConfirm: () => handleSetAllAddons('default'),
    })
  }

  const basicCount = BIOPOD_ADDONS.filter(a => getEffectiveTiers(a.id).includes('basic')).length
  const plusOnlyCount = BIOPOD_ADDONS.filter(a => !getEffectiveTiers(a.id).includes('basic') && getEffectiveTiers(a.id).includes('plus')).length
  const premiumOnlyCount = BIOPOD_ADDONS.filter(a => !getEffectiveTiers(a.id).includes('basic') && !getEffectiveTiers(a.id).includes('plus') && getEffectiveTiers(a.id).includes('premium')).length

  const filteredAddons = BIOPOD_ADDONS.filter(addon => {
    if (addonSearch.trim()) {
      const q = addonSearch.trim().toLowerCase()
      const match =
        addon.name?.toLowerCase().includes(q) ||
        addon.englishName?.toLowerCase().includes(q) ||
        addon.tagline?.toLowerCase().includes(q) ||
        addon.id?.toLowerCase().includes(q)
      if (!match) return false
    }
    if (addonTierFilter !== 'all') {
      const tiers = getEffectiveTiers(addon.id)
      if (addonTierFilter === 'basic' && !tiers.includes('basic')) return false
      if (addonTierFilter === 'plus' && (!tiers.includes('plus') || tiers.includes('basic'))) return false
      if (addonTierFilter === 'premium' && (tiers.includes('basic') || tiers.includes('plus') || !tiers.includes('premium'))) return false
    }
    return true
  })

  return {
    addonSearch, setAddonSearch,
    addonTierFilter, setAddonTierFilter,
    basicCount, plusOnlyCount, premiumOnlyCount,
    filteredAddons, getTierStatusMeta,
    dirtyAddons, savingAddons, getEffectiveTiers,
    handleResetModuleTiers, handleSetAllAddons, handleSaveModuleTiers,
    handleSetAddonPreset, handleToggleAddonTier,
  }
}
