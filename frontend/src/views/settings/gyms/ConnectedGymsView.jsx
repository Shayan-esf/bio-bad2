import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { api } from '../../../lib/api/api.js'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import GymProfileModal from './GymProfileModal.jsx'

export default function ConnectedGymsView() {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('all')
  const [selectedGym, setSelectedGym] = useState(null)

  const currentGymName = S?.gymMembership?.gymName || ''

  const loadGyms = async () => {
    try {
      setLoading(true)
      const res = await api('/api/gyms')
      if (res?.gyms && Array.isArray(res.gyms)) {
        setGyms(res.gyms)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری لیست باشگاه‌های متصل')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGyms()
  }, [])

  const cities = ['all', ...new Set(gyms.map(g => g.city).filter(Boolean))]

  const filteredGyms = gyms.filter(g => {
    if (cityFilter !== 'all' && g.city !== cityFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const match =
        g.name?.toLowerCase().includes(q) ||
        g.city?.toLowerCase().includes(q) ||
        g.district?.toLowerCase().includes(q) ||
        g.address?.toLowerCase().includes(q) ||
        (g.features && g.features.some(f => f.toLowerCase().includes(q)))
      if (!match) return false
    }
    return true
  })

  const handleSelectGymAsActive = (gym) => {
    update(draft => {
      if (!draft.gymMembership) {
        draft.gymMembership = {}
      }
      draft.gymMembership.gymName = gym.name
      draft.gymMembership.gymId = gym.id
      draft.gymMembership.city = gym.city
      draft.gymMembership.address = gym.address
      draft.gymMembership.phone = gym.phone || gym.mobile
      draft.gymMembership.updatedAt = new Date().toISOString()
    })
    toast(`باشگاه «${gym.name}» به عنوان باشگاه فعال شما انتخاب شد.`)
    setSelectedGym(null)
  }

  return (
    <div className="space-y-4 font-sans text-start pb-10">
      {/* 1. Header Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-teal-500/15 via-[var(--surface)] to-emerald-500/10 border border-teal-500/25 relative overflow-hidden shadow-xs">
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-teal-500 text-white flex items-center justify-center font-black shadow-md shrink-0">
            <Icon name="tag" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0">
                شبکه باشگاه‌های متصل بیوپاد
              </h2>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30">
                سیستم گیت و عضویت
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] mt-0.5 leading-relaxed font-medium">
              مجموعه‌های ورزشی طرف قرارداد که از گیت تردد، کارت هوشمند و مربیگری هماهنگ بیوپاد پشتیبانی می‌کنند.
            </p>
          </div>
        </div>

        {currentGymName && (
          <div className="mt-3.5 pt-3 border-t border-teal-500/20 flex items-center justify-between text-xs font-bold text-[var(--label)]">
            <div className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
              <Icon name="checkCircle" size={14} />
              <span>باشگاه فعال فعلی شما: <strong>{currentGymName}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Search & City Filters Bar */}
      <div className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] flex flex-col sm:flex-row gap-2.5 items-center justify-between shadow-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
          <Icon name="magnifier" size={16} className="text-[var(--label-3)] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی باشگاه، شهر، منطقه، امکانات..."
            className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-xs text-[var(--label-3)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={13} />
            </button>
          )}
        </div>

        {cities.length > 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none py-0.5">
            {cities.map(c => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  cityFilter === c
                    ? 'bg-teal-500 text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {c === 'all' ? 'همه شهرها' : c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Gym Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-[var(--label-3)] font-medium">
          درحال فراخوانی لیست باشگاه‌های متصل...
        </div>
      ) : filteredGyms.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label-3)]">
          باشگاهی با مشخصات جستجوشده یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredGyms.map(gym => {
            const isCurrent = currentGymName === gym.name
            return (
              <div
                key={gym.id}
                onClick={() => setSelectedGym(gym)}
                className={`group rounded-2xl border transition-all duration-200 overflow-hidden bg-[var(--surface)] hover:shadow-md cursor-pointer flex flex-col justify-between ${
                  isCurrent ? 'border-teal-500/60 ring-2 ring-teal-500/20' : 'border-[var(--sep)] hover:border-teal-500/30'
                }`}
              >
                {/* Image & Status Badge */}
                <div className="relative h-36 w-full bg-[var(--surface-2)] overflow-hidden">
                  <img
                    src={gym.coverImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'}
                    alt={gym.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5 flex-wrap">
                    {isCurrent && (
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-500 text-white text-[10px] font-black shadow-xs flex items-center gap-1">
                        <Icon name="checkCircle" size={11} />
                        باشگاه فعال شما
                      </span>
                    )}
                    {gym.licensed && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/80 backdrop-blur-sm text-white text-[10px] font-bold">
                        دارای مجوز رسمی
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-2.5 start-3 end-3 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-sm sm:text-base font-black drop-shadow-sm m-0">
                        {gym.name}
                      </h3>
                      <div className="text-[11px] text-white/80 font-medium flex items-center gap-1.5 mt-0.5">
                        <Icon name="mapPin" size={11} />
                        <span>{gym.city} {gym.district ? `· ${gym.district}` : ''}</span>
                      </div>
                    </div>
                    {gym.rating && (
                      <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/40 backdrop-blur-sm text-amber-300 text-xs font-black">
                        <Icon name="starFill" size={11} />
                        <span className="tabular-nums">{toPersianDigits(gym.rating)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-3.5 flex flex-col justify-between flex-1 gap-3">
                  <p className="text-xs text-[var(--label-2)] leading-relaxed font-medium line-clamp-2 m-0">
                    {gym.description}
                  </p>

                  {/* Feature Badges */}
                  {Array.isArray(gym.features) && gym.features.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {gym.features.slice(0, 3).map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-2)] text-[10px] font-semibold border border-[var(--sep)]"
                        >
                          {f}
                        </span>
                      ))}
                      {gym.features.length > 3 && (
                        <span className="text-[10px] text-[var(--label-3)] font-bold">
                          +{toPersianDigits(gym.features.length - 3)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer Card Row */}
                  <div className="pt-2.5 border-t border-[var(--sep)] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-[var(--label-3)] text-[11px]">
                      <span>ظرفیت: <strong>{toPersianDigits(gym.hallCapacity || 50)}</strong> نفر</span>
                      {gym.currentAttendance > 0 && (
                        <span className="text-teal-600 dark:text-teal-400 font-bold">
                          ({toPersianDigits(gym.currentAttendance)} نفر حاضر)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-bold group-hover:translate-x-[-2px] transition-transform">
                      <span>مشاهده پروفایل</span>
                      <Icon name="chevronLeft" size={12} />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* 4. Gym Profile Sheet / Modal */}
      {selectedGym && (
        <GymProfileModal
          gym={selectedGym}
          isCurrent={currentGymName === selectedGym.name}
          onSelectAsActive={() => handleSelectGymAsActive(selectedGym)}
          onClose={() => setSelectedGym(null)}
        />
      )}
    </div>
  )
}
