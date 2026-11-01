import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { fetchGymClasses, saveGymClass, deleteGymClass } from '@domains/gym-portal/lib/gym-portal-api.js'
import { useUI } from '@store/ui/useUI.js'

const DAYS_OF_WEEK = [
  { id: 0, label: 'شنبه' },
  { id: 1, label: 'یکشنبه' },
  { id: 2, label: 'دوشنبه' },
  { id: 3, label: 'سه‌شنبه' },
  { id: 4, label: 'چهارشنبه' },
  { id: 5, label: 'پنج‌شنبه' },
  { id: 6, label: 'جمعه' },
]

export default function GymClassesTab({ gym }) {
  const toast = useUI(s => s.toast)
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState('all')
  const [selectedGender, setSelectedGender] = useState('all')
  const [editingClass, setEditingClass] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadClasses = async () => {
    setLoading(true)
    try {
      const data = await fetchGymClasses(gym?.id)
      setClasses(data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClasses()
  }, [gym?.id])

  const coachesList = useMemo(() => {
    if (Array.isArray(gym?.coaches) && gym.coaches.length > 0) {
      return gym.coaches
    }
    return ['استاد علی امینی', 'سارا احمدی', 'رضا کمالی', 'استاد مهدی رضایی']
  }, [gym?.coaches])

  const filteredClasses = useMemo(() => {
    return classes.filter(c => {
      const matchGender = selectedGender === 'all' || c.gender === selectedGender
      const matchDay = selectedDay === 'all' || (Array.isArray(c.daysIdx) && c.daysIdx.includes(Number(selectedDay))) || (Array.isArray(c.days) && c.days.includes(selectedDay))
      return matchGender && matchDay
    })
  }, [classes, selectedGender, selectedDay])

  const handleOpenNew = () => {
    setEditingClass({
      id: '',
      title: '',
      coachName: coachesList[0] || 'استاد علی امینی',
      gender: 'men',
      level: 'عمومی / تمام سطوح',
      days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
      daysIdx: [0, 2, 4],
      startTime: '۱۸:۰۰',
      endTime: '۱۹:۱۵',
      capacity: 15,
      feeMonthly: 1200000,
      room: 'سالن شماره ۱',
      status: 'active',
    })
  }

  const handleSaveClass = async (e) => {
    e.preventDefault()
    if (!editingClass.title.trim()) {
      toast('عنوان کلاس الزامی است')
      return
    }

    setSaving(true)
    try {
      const res = await saveGymClass(editingClass, gym?.id)
      if (res?.ok) {
        toast(res.message || 'کلاس ذخیره شد')
        setEditingClass(null)
        loadClasses()
      } else {
        toast(res?.error || 'خطا در ثبت کلاس')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (classId) => {
    if (!window.confirm('آیا از حذف این برنامه کلاس اطمینان دارید؟')) return
    const res = await deleteGymClass(classId, gym?.id)
    if (res?.ok) {
      toast('کلاس با موفقیت حذف شد')
      loadClasses()
    }
  }

  const toggleDayIdx = (dayIdx, dayLabel) => {
    setEditingClass(prev => {
      const currentIdxs = prev.daysIdx || []
      const currentDays = prev.days || []
      const has = currentIdxs.includes(dayIdx)
      const nextIdxs = has ? currentIdxs.filter(i => i !== dayIdx) : [...currentIdxs, dayIdx].sort()
      const nextDays = has ? currentDays.filter(d => d !== dayLabel) : [...currentDays, dayLabel]
      return { ...prev, daysIdx: nextIdxs, days: nextDays }
    })
  }

  return (
    <div className="flex flex-col gap-3.5 font-sans text-start">
      {/* Top Header & Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">کل کلاس‌های فعال</span>
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Icon name="calendar" size={15} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black text-[var(--label)]">
              {toPersianDigits(classes.length)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">کلاس هفتگی</span>
          </div>
          <div className="text-[10px] text-teal-600 dark:text-teal-400 font-bold mt-1">
            برنامه‌ریزی ترم جاری
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">ورزشکاران ثبت‌نامی</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Icon name="users" size={15} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400">
              {toPersianDigits(classes.reduce((acc, c) => acc + (c.enrolledCount || 0), 0))}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">شاگرد</span>
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-1 font-medium">
            ظرفیت کل: {toPersianDigits(classes.reduce((acc, c) => acc + (c.capacity || 0), 0))} نفر
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">سانس‌های بانوان</span>
            <div className="w-7 h-7 rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <Icon name="person" size={15} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black text-pink-600 dark:text-pink-400">
              {toPersianDigits(classes.filter(c => c.gender === 'women').length)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">کلاس اختصاصی</span>
          </div>
          <div className="text-[10px] text-pink-600 dark:text-pink-400 font-bold mt-1">
            پیلاتس، TRX، چربی‌سوزی
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-3)]">
            <span className="text-xs font-bold">سانس‌های آقایان</span>
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Icon name="dumbbell" size={15} />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">
              {toPersianDigits(classes.filter(c => c.gender === 'men').length)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] ms-1">کلاس اختصاصی</span>
          </div>
          <div className="text-[10px] text-blue-600 dark:text-blue-400 font-bold mt-1">
            کراس‌فیت، هایپرتروفی، پاور
          </div>
        </div>
      </div>

      {/* Action Bar & Filters */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between flex-wrap gap-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Gender Filter */}
          <div className="flex items-center bg-[var(--surface-2)] p-1 rounded-xl border border-[var(--sep)] text-xs">
            <button
              onClick={() => setSelectedGender('all')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                selectedGender === 'all' ? 'bg-teal-600 text-white shadow-xs' : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              همه
            </button>
            <button
              onClick={() => setSelectedGender('women')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                selectedGender === 'women' ? 'bg-pink-600 text-white shadow-xs' : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              بانوان
            </button>
            <button
              onClick={() => setSelectedGender('men')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                selectedGender === 'men' ? 'bg-blue-600 text-white shadow-xs' : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              آقایان
            </button>
          </div>

          {/* Day Filter */}
          <select
            value={selectedDay}
            onChange={e => setSelectedDay(e.target.value)}
            className="bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] px-3 py-1.5 rounded-xl outline-none cursor-pointer"
          >
            <option value="all">تمام روزهای هفته</option>
            {DAYS_OF_WEEK.map(d => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 ms-auto sm:ms-0"
        >
          <Icon name="plus" size={15} />
          <span>تعریف کلاس و زمان‌بندی جدید</span>
        </button>
      </div>

      {/* Class Schedule Grid */}
      {loading ? (
        <div className="p-8 text-center text-xs text-[var(--label-3)]">در حال بارگذاری زمان‌بندی کلاس‌ها...</div>
      ) : filteredClasses.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label-3)]">
          هیچ کلاسی با فیلتر انتخابی شما تعریف نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredClasses.map(c => {
            const isFull = (c.enrolledCount || 0) >= (c.capacity || 1)
            const occupancyPct = Math.min(100, Math.round(((c.enrolledCount || 0) / (c.capacity || 1)) * 100))

            return (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col justify-between gap-3 hover:border-teal-500/40 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          c.gender === 'women'
                            ? 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border border-pink-500/30'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                        }`}>
                          {c.gender === 'women' ? 'سانس بانوان' : 'سانس آقایان'}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)]">
                          {c.level || 'سطح آزاد'}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-[var(--label)] mt-1.5 leading-snug">{c.title}</h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingClass(c)}
                        className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-teal-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="ویرایش کلاس"
                      >
                        <Icon name="pencil" size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors cursor-pointer"
                        title="حذف کلاس"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Class Meta Details */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-[var(--sep)] text-xs">
                    <div className="flex items-center gap-1.5 text-[var(--label-2)]">
                      <Icon name="person" size={14} className="text-indigo-500" />
                      <span>مربی: <b>{c.coachName}</b></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[var(--label-2)]">
                      <Icon name="clock" size={14} className="text-amber-500" />
                      <span>ساعت: <b>{c.startTime} الی {c.endTime}</b></span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[var(--label-2)]">
                      <Icon name="building" size={14} className="text-teal-500" />
                      <span>مکان: {c.room || 'سالن اصلی'}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[var(--label-2)]">
                      <Icon name="creditCard" size={14} className="text-emerald-500" />
                      <span>شهریه: <b>{formatToman(c.feeMonthly || 0)}</b></span>
                    </div>
                  </div>

                  {/* Days Tag Badges */}
                  <div className="flex items-center gap-1 flex-wrap mt-2.5">
                    <span className="text-[11px] text-[var(--label-3)] me-1">روزهای برگزاری:</span>
                    {Array.isArray(c.days) && c.days.map(d => (
                      <span key={d} className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)]">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Capacity & Enrollment Progress */}
                <div className="pt-2.5 border-t border-[var(--sep)]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[var(--label-3)]">ظرفیت تکمیل شده:</span>
                    <span className="font-black text-[var(--label)]">
                      {toPersianDigits(c.enrolledCount || 0)} از {toPersianDigits(c.capacity || 1)} نفر
                      {isFull && <span className="text-rose-500 text-[10px] ms-1">(تکمیل)</span>}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--surface-2)] h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        occupancyPct >= 100 ? 'bg-rose-500' : occupancyPct >= 75 ? 'bg-amber-500' : 'bg-teal-500'
                      }`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Class Modal Sheet */}
      {editingClass && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--sep)] rounded-3xl shadow-2xl overflow-hidden p-5 text-start font-sans">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                  <Icon name="calendar" size={17} />
                </div>
                <h3 className="text-sm font-black text-[var(--label)]">
                  {editingClass.id ? 'ویرایش کلاس ورزشی' : 'تعریف کلاس و سانس گروهی جدید'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingClass(null)}
                className="w-7 h-7 rounded-xl bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">عنوان کلاس</label>
                <input
                  type="text"
                  value={editingClass.title}
                  onChange={e => setEditingClass(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="مثال: کراس‌فیت تخصصی، پیلاتس بانوان، هایپرتروفی"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">مربی مسئول</label>
                  <select
                    value={editingClass.coachName}
                    onChange={e => setEditingClass(prev => ({ ...prev, coachName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 cursor-pointer"
                  >
                    {coachesList.map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">سانس جنسیت</label>
                  <select
                    value={editingClass.gender}
                    onChange={e => setEditingClass(prev => ({ ...prev, gender: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 cursor-pointer"
                  >
                    <option value="men">آقایان</option>
                    <option value="women">بانوان</option>
                  </select>
                </div>
              </div>

              {/* Days Checkbox Matrix */}
              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">روزهای برگزاری در هفته</label>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {DAYS_OF_WEEK.map(d => {
                    const isChecked = (editingClass.daysIdx || []).includes(d.id)
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleDayIdx(d.id, d.label)}
                        className={`py-1.5 px-1 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                          isChecked
                            ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                            : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:border-teal-500/40'
                        }`}
                      >
                        {d.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">ساعت شروع</label>
                  <input
                    type="text"
                    value={editingClass.startTime}
                    onChange={e => setEditingClass(prev => ({ ...prev, startTime: e.target.value }))}
                    placeholder="۱۸:۰۰"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">ساعت پایان</label>
                  <input
                    type="text"
                    value={editingClass.endTime}
                    onChange={e => setEditingClass(prev => ({ ...prev, endTime: e.target.value }))}
                    placeholder="۱۹:۱۵"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">حداکثر ظرفیت (نفر)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={editingClass.capacity}
                    onChange={e => setEditingClass(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">شهریه ماهانه (تومان)</label>
                  <input
                    type="number"
                    step="100000"
                    value={editingClass.feeMonthly}
                    onChange={e => setEditingClass(prev => ({ ...prev, feeMonthly: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">محل برگزاری / استودیو</label>
                  <input
                    type="text"
                    value={editingClass.room || ''}
                    onChange={e => setEditingClass(prev => ({ ...prev, room: e.target.value }))}
                    placeholder="سالن اصلی، استودیو شماره ۲"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">سطح تمرینی</label>
                  <input
                    type="text"
                    value={editingClass.level || ''}
                    onChange={e => setEditingClass(prev => ({ ...prev, level: e.target.value }))}
                    placeholder="مقدماتی، پیشرفته، تمام سطوح"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--sep)] mt-2">
                <button
                  type="button"
                  onClick={() => setEditingClass(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <Icon name="check" size={15} />
                  <span>{saving ? 'در حال ثبت...' : 'ذخیره اطلاعات کلاس'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
