import { useState } from 'react'

export function useGymDetailHandlers({ values, onChange }) {
  const patch = next => onChange({ ...values, ...next })
  const sessions = Array.isArray(values.sessions) ? values.sessions : []
  const plans = Array.isArray(values.plans) ? values.plans : []

  const patchPlan = (index, next) => {
    patch({ plans: plans.map((p, i) => (i === index ? { ...p, ...next } : p)) })
  }
  const addPlan = () => {
    if (plans.length >= 10) return
    patch({
      plans: [
        ...plans,
        {
          id: `plan_${Date.now()}`,
          title: 'طرح شهریه جدید',
          durationDays: 30,
          sessionsCount: '۲۴',
          price: 2000000,
          discountPct: '',
          badge: 'طرح عادی',
          isVip: false,
          features: 'ورود با گیت هوشمند بیوپاد، کمد الکترونیکی',
        },
      ],
    })
  }
  const removePlan = index => {
    patch({ plans: plans.filter((_, i) => i !== index) })
  }

  const patchSession = (index, next) => {
    patch({ sessions: sessions.map((s, i) => (i === index ? { ...s, ...next } : s)) })
  }
  const toggleDay = (index, dayId) => {
    const session = sessions[index]
    const days = session.days.includes(dayId)
      ? session.days.filter(d => d !== dayId)
      : [...session.days, dayId].sort((a, b) => a - b)
    patchSession(index, { days })
  }

  const addSession = () => patch({ sessions: [...sessions, { title: '', time: '', gender: 'general', days: [], note: '', private: false }] })
  const removeSession = index => patch({ sessions: sessions.filter((_, i) => i !== index) })

  const currentFeatures = Array.isArray(values.features) ? values.features : []
  const toggleAmenity = (name) => {
    const exists = currentFeatures.includes(name)
    const next = exists
      ? currentFeatures.filter(f => f !== name)
      : [...currentFeatures, name]
    patch({ features: next })
  }

  const [customAmenity, setCustomAmenity] = useState('')
  const handleAddCustomAmenity = (e) => {
    e.preventDefault()
    const trimmed = customAmenity.trim()
    if (!trimmed || currentFeatures.includes(trimmed)) return
    patch({ features: [...currentFeatures, trimmed] })
    setCustomAmenity('')
  }
  const removeCustomAmenity = (name) => {
    patch({ features: currentFeatures.filter(f => f !== name) })
  }

  const currentContractServices = Array.isArray(values.contractServices) ? values.contractServices : []
  const toggleContractService = (id) => {
    const exists = currentContractServices.includes(id)
    const next = exists
      ? currentContractServices.filter(s => s !== id)
      : [...currentContractServices, id]
    patch({ contractServices: next })
  }

  const promotions = Array.isArray(values.promotions) ? values.promotions : []
  const patchPromotion = (index, next) => {
    patch({ promotions: promotions.map((pr, i) => (i === index ? { ...pr, ...next } : pr)) })
  }
  const addPromotion = () => {
    if (promotions.length >= 6) return
    patch({
      promotions: [
        ...promotions,
        {
          icon: 'tag',
          label: 'تخفیف ویژه اعضای بیوپاد',
          sub: 'اعتبار برای ثبت‌نام این دوره',
          tone: 'text-amber-500',
          code: 'OFFER20',
        },
      ],
    })
  }
  const removePromotion = (index) => {
    patch({ promotions: promotions.filter((_, i) => i !== index) })
  }

  return {
    patch,
    sessions,
    plans,
    patchPlan,
    addPlan,
    removePlan,
    patchSession,
    toggleDay,
    addSession,
    removeSession,
    currentFeatures,
    toggleAmenity,
    customAmenity,
    setCustomAmenity,
    handleAddCustomAmenity,
    removeCustomAmenity,
    currentContractServices,
    toggleContractService,
    promotions,
    patchPromotion,
    addPromotion,
    removePromotion,
  }
}