import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { loadSampleGym } from '@domains/membership/lib/sample-gym.js'
import GymDetailsFields, { detailFromGym, detailPayload } from './GymDetailsFields.jsx'
import { AddEditGymSheet } from './AddEditGymSheet.jsx'
import { ReviewGymDraftSheet } from './ReviewGymDraftSheet.jsx'

export { AddEditGymSheet, ReviewGymDraftSheet }

export default function AdminGymOwnersTab() {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const loadGyms = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/gyms')
      if (res?.gyms) setGyms(res.gyms)
      loadSampleGym()
    } catch (err) {
      toast(err.message || 'خطا در دریافت لیست باشگاه‌ها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGyms()
  }, [])

  const toggleGymStatus = async (id) => {
    const gym = gyms.find(g => g.id === id)
    if (!gym) return
    const nextStatus = gym.status === 'active' ? 'suspended' : 'active'
    try {
      await api('/api/admin/gyms/status', {
        method: 'POST',
        body: JSON.stringify({ id, status: nextStatus })
      })
      toast(nextStatus === 'active' ? `باشگاه «${gym.name}» فعال شد.` : `همکاری با باشگاه «${gym.name}» به حالت تعلیق درآمد.`)
      await loadGyms()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت باشگاه')
    }
  }

  const deleteGym = async (id, name) => {
    if (!confirm(`آیا از حذف باشگاه «${name}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/gyms/delete', {
        method: 'POST',
        body: JSON.stringify({ id })
      })
      toast(`باشگاه «${name}» حذف شد.`)
      await loadGyms()
    } catch (err) {
      toast(err.message || 'خطا در حذف باشگاه')
    }
  }

  const chooseSampleGym = async (gym) => {
    const nextId = gym.isSample ? null : gym.id
    try {
      await api('/api/admin/gyms/sample', {
        method: 'POST',
        body: JSON.stringify({ id: nextId })
      })
      toast(nextId
        ? `باشگاه «${gym.name}» به عنوان باشگاه نمونه انتخاب شد.`
        : 'انتخاب باشگاه نمونه حذف شد.')
      await loadGyms()
      loadSampleGym()
    } catch (err) {
      toast(err.message || 'خطا در انتخاب باشگاه نمونه')
    }
  }

  const openAddGymModal = () => {
    openSheet(close => <AddEditGymSheet close={close} onSaved={loadGyms} />)
  }

  const openEditGymModal = (gym) => {
    openSheet(close => <AddEditGymSheet initialGym={gym} close={close} onSaved={loadGyms} />)
  }

  const openReviewDraftModal = (gym) => {
    openSheet(close => <ReviewGymDraftSheet gym={gym} close={close} onSaved={loadGyms} />)
  }

  const pendingReviewGyms = gyms.filter(g => g.approvalStatus === 'pending_review' && g.pendingDraft)

  const filteredGyms = gyms.filter(g => {
    if (search.trim()) {
      const q = search.toLowerCase()
      const match =
        g.name?.toLowerCase().includes(q) ||
        g.managerName?.toLowerCase().includes(q) ||
        g.city?.toLowerCase().includes(q) ||
        g.district?.toLowerCase().includes(q)
      if (!match) return false
    }
    if (filter === 'pending_review') return g.approvalStatus === 'pending_review'
    if (filter !== 'all' && g.status !== filter) return false
    return true
  })

  return (
    <div className="flex flex-col gap-4 font-sans text-start">
      {/* Pending Reviews Notice Banner */}
      {pendingReviewGyms.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Icon name="clock" size={20} />
            </div>
            <div>
              <div className="text-sm font-black text-amber-700 dark:text-amber-300">
                {toPersianDigits(pendingReviewGyms.length)} درخواست ویرایش پروفایل باشگاه در انتظار تایید
              </div>
              <div className="text-xs text-[var(--label-2)] mt-0.5">
                مدیران این مجموعه‌ها اطلاعات و ساعات سانس جدید ثبت کرده‌اند که پیش از انتشار عمومی نیازمند تایید شماست.
              </div>
            </div>
          </div>
          <button
            onClick={() => setFilter('pending_review')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs transition-transform active:scale-95"
          >
            مشاهده درخواست‌ها
          </button>
        </div>
      )}

      {/* Quick Gym Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">باشگاه‌های طرف قرارداد</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(gyms.length)} مجموعه ورزشی
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">کل ظرفیت اسمی سالن‌ها</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(gyms.reduce((acc, g) => acc + (g.hallCapacity || 0), 0))} ورزشکار
          </div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="text-xs text-[var(--label-3)] font-medium">ورزشکاران حاضر در سالن‌ها</div>
          <div className="text-xl sm:text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">
            {toPersianDigits(gyms.reduce((acc, g) => acc + (g.currentAttendance || 0), 0))} نفر
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between flex-wrap gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
          <Icon name="magnifier" size={16} className="text-[var(--label-3)] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی مجموعه (نام باشگاه، مدیر، منطقه)..."
            className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'all', label: 'همه باشگاه‌ها' },
            { id: 'pending_review', label: `در انتظار تایید (${toPersianDigits(pendingReviewGyms.length)})` },
            { id: 'active', label: 'فعال' },
            { id: 'pending_contract', label: 'درحال تمدید' },
            { id: 'suspended', label: 'معلق' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === f.id
                  ? 'bg-teal-500 text-white shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {f.label}
            </button>
          ))}

          <button
            onClick={openAddGymModal}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 ms-auto sm:ms-2"
          >
            <Icon name="plus" size={14} />
            <span>ثبت باشگاه جدید</span>
          </button>
        </div>
      </div>

      {/* Gyms List */}
      <div className="flex flex-col gap-3">
        {loading ? (
          <div className="text-center py-12 text-xs text-[var(--label-3)] font-medium">
            درحال بارگذاری باشگاه‌ها...
          </div>
        ) : filteredGyms.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label-3)]">
            هیچ باشگاه ورزشی مطابق با جستجو پیدا نشد.
          </div>
        ) : (
          filteredGyms.map(g => {
            const isActive = g.status === 'active'
            const isPending = g.status === 'pending_contract'
            return (
              <div
                key={g.id}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] flex flex-col gap-3 shadow-xs hover:border-teal-500/30 transition-colors"
              >
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-center font-black text-[var(--label)] overflow-hidden shrink-0">
                      {g.coverImage ? (
                        <img src={g.coverImage} alt={g.name} className="w-full h-full object-cover" />
                      ) : (
                        <Icon name="tag" size={20} className="text-teal-600 dark:text-teal-400" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-[var(--label)]">{g.name}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30'
                              : isPending
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {isActive ? 'فعال و متصل' : isPending ? 'قرارداد درحال بررسی' : 'معلق'}
                        </span>
                        {g.licensed && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                            ✓ دارای مجوز رسمی
                          </span>
                        )}
                        {g.isSample && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30">
                            باشگاه نمونه
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--label-2)] mt-0.5 font-medium">
                        مدیر: {g.managerName || '–'} · {g.city} {g.district ? `· ${g.district}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => chooseSampleGym(g)}
                      disabled={!isActive}
                      aria-pressed={!!g.isSample}
                      title={!isActive
                        ? 'فقط باشگاه فعال می‌تواند نمونه باشد'
                        : g.isSample ? 'حذف از حالت نمونه' : 'انتخاب به‌عنوان باشگاه نمونه'}
                      className={`p-1.5 rounded-xl border cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                        g.isSample
                          ? 'border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      <Icon name={g.isSample ? 'starFill' : 'star'} size={14} />
                    </button>
                    <button
                      onClick={() => openEditGymModal(g)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer flex items-center gap-1"
                    >
                      <Icon name="pencil" size={13} />
                      <span>ویرایش</span>
                    </button>
                    <button
                      onClick={() => nav(`/gym-portal?gymId=${g.id}`)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 cursor-pointer flex items-center gap-1"
                      title="ورود به پنل مدیریت این مجموعه"
                    >
                      <Icon name="externalLink" size={13} />
                      <span>پنل باشگاه</span>
                    </button>
                    <button
                      onClick={() => toggleGymStatus(g.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        isActive
                          ? 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                          : 'bg-teal-600 text-white'
                      }`}
                    >
                      {isActive ? 'تعلیق' : 'فعال‌سازی'}
                    </button>
                    <button
                      onClick={() => deleteGym(g.id, g.name)}
                      className="p-1.5 rounded-xl text-xs font-bold cursor-pointer border border-rose-500/30 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20"
                      title="حذف باشگاه"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>

                {/* Pending Draft Review Banner */}
                {g.approvalStatus === 'pending_review' && g.pendingDraft && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Icon name="clock" size={16} className="text-amber-600 dark:text-amber-400" />
                      <span className="text-xs font-black text-amber-800 dark:text-amber-200">
                        پیش‌نویس جدید در انتظار تایید ادمین ({g.pendingDraft.notes || 'تغییرات پروفایل'})
                      </span>
                    </div>
                    <button
                      onClick={() => openReviewDraftModal(g)}
                      className="px-3 py-1 rounded-lg text-xs font-black bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs transition-transform active:scale-95"
                    >
                      بررسی و تایید تغییرات
                    </button>
                  </div>
                )}

                {/* Facility Telemetry */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)] text-xs">
                  <div>
                    <span className="text-[var(--label-3)]">ظرفیت سالن: </span>
                    <strong className="text-[var(--label)]">
                      {toPersianDigits(g.hallCapacity || 50)} نفر
                    </strong>
                  </div>
                  <div>
                    <span className="text-[var(--label-3)]">ورزشکاران حاضر: </span>
                    <strong className="text-teal-600 dark:text-teal-400">
                      {toPersianDigits(g.currentAttendance || 0)} نفر
                    </strong>
                  </div>
                  <div>
                    <span className="text-[var(--label-3)]">مربیان: </span>
                    <strong className="text-[var(--label)]">{toPersianDigits(g.coachCount || 1)} نفر</strong>
                  </div>
                  <div>
                    <span className="text-[var(--label-3)]">تماس: </span>
                    <span className="text-[var(--label)] ltr-text font-semibold">{g.phone || g.mobile || '–'}</span>
                  </div>
                </div>

                {/* Description & Address */}
                {(g.description || g.address) && (
                  <div className="text-xs text-[var(--label-2)] leading-relaxed">
                    {g.description && <p className="m-0 mb-1 line-clamp-1">{g.description}</p>}
                    {g.address && (
                      <div className="text-[11px] text-[var(--label-3)] flex items-center gap-1">
                        <Icon name="mapPin" size={11} />
                        <span>{g.address}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}




