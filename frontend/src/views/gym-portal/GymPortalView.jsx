import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import { fetchGymProfile, FALLBACK_GYM } from '@domains/gym-portal/lib/gym-portal-api.js'

import GymOverviewTab from './tabs/GymOverviewTab.jsx'
import GymProfileEditTab from './tabs/GymProfileEditTab.jsx'
import GymServicesTab from './tabs/GymServicesTab.jsx'
import GymClassesTab from './tabs/GymClassesTab.jsx'
import GymCoachesTab from './tabs/GymCoachesTab.jsx'
import GymSalesStatsTab from './tabs/GymSalesStatsTab.jsx'

export default function GymPortalView() {
  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const paramGymId = searchParams.get('gymId')
  const user = useStore(s => s.user)

  const [gym, setGym] = useState(FALLBACK_GYM)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [isAdminActing, setIsAdminActing] = useState(false)
  const [availableGyms, setAvailableGyms] = useState([])

  const loadData = async (targetId = paramGymId) => {
    try {
      setLoading(true)
      const res = await fetchGymProfile(targetId)
      if (res?.gym) {
        setGym(res.gym)
        setIsAdminActing(Boolean(res.isAdminActing || user?.admin))
        if (Array.isArray(res.availableGyms)) setAvailableGyms(res.availableGyms)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(paramGymId)
  }, [paramGymId])

  const handleSelectGym = (id) => {
    setSearchParams(id ? { gymId: id } : {})
    loadData(id)
  }

  const TABS = [
    { id: 'overview', label: 'پیشخوان', icon: 'grid' },
    { id: 'profile', label: 'پروفایل', icon: 'edit' },
    { id: 'classes', label: 'کلاس‌ها و زمان‌بندی', icon: 'calendar' },
    { id: 'services', label: 'خدمات بیوپاد', icon: 'bolt' },
    { id: 'coaches', label: 'مربیان', icon: 'users' },
    { id: 'sales', label: 'فروش مکمل', icon: 'chartLine' },
  ]

  const isPending = gym.approvalStatus === 'pending_review'
  const isRejected = gym.approvalStatus === 'rejected'

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--label)] pb-28 font-sans select-none" style={{ direction: 'rtl' }}>
      {/* Ghost Bar / Admin Switcher */}
      {isAdminActing && (
        <div className="bg-gradient-to-r from-teal-900 via-indigo-950 to-slate-900 text-white px-3 sm:px-4 py-2 flex items-center justify-between text-xs border-b border-teal-500/30 sticky top-0 z-40 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span className="font-bold text-[11px] sm:text-xs">دسترسی مدیریت بیوپاد (Ghost Mode)</span>
          </div>
          {availableGyms.length > 0 && (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-[10px] sm:text-[11px] text-teal-200 hidden sm:inline">باشگاه:</span>
              <select
                value={gym.id || ''}
                onChange={e => handleSelectGym(e.target.value)}
                className="bg-black/60 border border-teal-500/40 rounded-lg px-2 py-1 text-[11px] sm:text-xs text-white outline-none cursor-pointer max-w-[150px] sm:max-w-none truncate"
              >
                {availableGyms.map(g => (
                  <option key={g.id} value={g.id} className="bg-slate-900 text-white">
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Hero / Header Card */}
      <div className="relative overflow-hidden bg-[var(--surface)] border-b border-[var(--sep)] shadow-xs">
        <div className="h-28 sm:h-36 w-full relative overflow-hidden bg-gradient-to-r from-teal-800 to-indigo-900">
          {gym.coverImage && (
            <img
              src={gym.coverImage}
              alt={gym.name}
              className="w-full h-full object-cover opacity-40 mix-blend-overlay"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-black/30" />

          {/* Top Quick Actions over Cover */}
          <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-center justify-between z-10">
            <button
              onClick={() => nav(-1)}
              className="px-2.5 py-1.5 rounded-xl bg-black/40 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1 hover:bg-black/60 cursor-pointer transition-all active:scale-95"
            >
              <Icon name="chevronRight" size={16} />
              <span>بازگشت</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-teal-500/30 backdrop-blur-md border border-teal-400/40 text-teal-200 text-[10px] font-black">
                پنل هوشمند بیوپاد
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 pb-3 -mt-10 sm:-mt-12 relative flex items-end justify-between flex-wrap gap-3">
          <div className="flex items-end gap-3 sm:gap-3.5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[var(--surface)] border-2 border-[var(--sep)] p-1 shadow-md overflow-hidden flex items-center justify-center shrink-0">
              {gym.logoUrl ? (
                <img src={gym.logoUrl} alt={gym.name} className="w-full h-full object-contain rounded-xl" />
              ) : (
                <div className="w-full h-full rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center font-black text-2xl">
                  {gym.name ? gym.name.slice(0, 1) : 'ب'}
                </div>
              )}
            </div>

            <div className="mb-0.5">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h1 className="text-base sm:text-xl font-black text-[var(--label)] leading-snug">{gym.name}</h1>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  isPending
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 animate-pulse'
                    : isRejected
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                    : 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30'
                }`}>
                  {isPending ? 'در انتظار تایید ادمین' : isRejected ? 'تغییرات رد شد' : 'پروفایل تایید شده'}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold hidden sm:inline">
                  ✓ گیت و کمد متصل
                </span>
              </div>
              <div className="text-[11px] sm:text-xs text-[var(--label-2)] mt-0.5">
                مدیریت: {gym.managerName || 'نامشخص'} · {gym.city} {gym.district ? `(${gym.district})` : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Tab Navigation Bar */}
        <div className="hidden sm:flex max-w-4xl mx-auto px-4 items-center gap-1 overflow-x-auto no-scrollbar border-t border-[var(--sep)] pt-1">
          {TABS.map(tab => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-black border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'border-teal-600 text-teal-600 dark:text-teal-400'
                    : 'border-transparent text-[var(--label-3)] hover:text-[var(--label-2)]'
                }`}
              >
                <Icon name={tab.icon} size={15} />
                <span>{tab.label}</span>
                {tab.id === 'profile' && isPending && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 animate-ping" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-3 sm:px-4 pt-3 sm:pt-4">
        {loading ? (
          <div className="text-center py-16 text-xs text-[var(--label-3)]">
            در حال بارگذاری اطلاعات پنل باشگاه...
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <GymOverviewTab gym={gym} onSelectTab={setActiveTab} />
            )}
            {activeTab === 'profile' && (
              <GymProfileEditTab gym={gym} onProfileUpdated={updated => setGym(updated)} />
            )}
            {activeTab === 'classes' && (
              <GymClassesTab gym={gym} />
            )}
            {activeTab === 'services' && (
              <GymServicesTab gym={gym} onServicesUpdated={s => setGym(prev => ({ ...prev, services: s }))} />
            )}
            {activeTab === 'coaches' && (
              <GymCoachesTab gym={gym} />
            )}
            {activeTab === 'sales' && (
              <GymSalesStatsTab gym={gym} />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Sticky Thumb Navigation) */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--sep)] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around z-30 shadow-lg">
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[54px] py-1 px-1.5 rounded-xl transition-all relative cursor-pointer active:scale-95 ${
                isActive
                  ? 'text-teal-600 dark:text-teal-400 font-black'
                  : 'text-[var(--label-3)] font-medium hover:text-[var(--label-2)]'
              }`}
            >
              <div className="relative">
                <Icon name={tab.icon} size={20} />
                {tab.id === 'profile' && isPending && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </div>
              <span className="text-[10px] mt-0.5 whitespace-nowrap">{tab.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-0.5" />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
