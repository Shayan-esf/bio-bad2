import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { CharacterAvatar } from '@domains/companion/index.js'

export default function CoachPendingQueuePanel({
  coaches = [],
  coachUsers = [],
  loadCoaches,
  openCoachModal,
  toggleDedicatedSheet,
  handleToggleGhostMode,
  toast,
}) {
  const [submittingId, setSubmittingId] = useState(null)
  const pendingCoaches = coaches.filter(c => c.status === 'pending' || c.hasPendingUpdate || c.showInDedicatedSheet === false)
  const publishedCount = coaches.filter(c => c.showInDedicatedSheet !== false && c.status === 'verified').length

  const handleApproveAndPublish = async (coach) => {
    try {
      setSubmittingId(coach.id)
      await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify({ ...coach, status: 'verified', showInDedicatedSheet: true, hasPendingUpdate: false }),
      })
      toast(`مربی «${coach.name}» با موفقیت تایید و در لیست عمومی منتشر شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تایید و انتشار مربی')
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <div className="space-y-4 text-start font-sans">
      {/* 1. Quick Stats Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--label-2)] font-bold">کاربران با نقش مربیگری</div>
            <div className="text-xl font-black text-[var(--label)] mt-0.5">{toPersianDigits(coachUsers.length)} نفر</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-black">👥</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-600 dark:text-amber-400 font-bold">در صف تایید یا مخفی</div>
            <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">{toPersianDigits(pendingCoaches.length)} مربی</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black">⏳</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">منتشرشده در لیست عمومی</div>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{toPersianDigits(publishedCount)} مربی</div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black">✅</div>
        </div>
      </div>

      {/* 2. Section: Pending Profile Approval & Directory Listing */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <h3 className="text-sm font-black text-[var(--label)] m-0">صف بررسی و تایید مربیان جهت نمایش در اپ</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
              {toPersianDigits(pendingCoaches.length)} مورد
            </span>
          </div>
          <p className="text-[11px] text-[var(--label-2)] m-0">مربیانی که درخواست ثبت کرده‌اند یا نمایش عمومی آن‌ها غیرفعال است.</p>
        </div>

        {pendingCoaches.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--label-3)]">هیچ مربی در صف انتظار وجود ندارد. تمام مربیان تعیین وضعیت شده‌اند.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {pendingCoaches.map(coach => (
              <div key={coach.id} className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {(() => {
                      const photo = coach.photoUrl || coach.avatarUrl
                      const avatarId = coach.avatarId
                      return (
                        <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface-3)] flex items-center justify-center">
                          {photo ? (
                            <img
                              src={photo}
                              alt={coach.name}
                              className="w-full h-full object-cover"
                            />
                          ) : avatarId ? (
                            <CharacterAvatar id={avatarId} size={44} ring={false} />
                          ) : (
                            <span className="font-black text-sm text-[var(--label)]">{(coach.name || 'م').slice(0, 2)}</span>
                          )}
                        </div>
                      )
                    })()}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-[var(--label)] truncate">{coach.name}</span>
                        {coach.isApplication && (
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                            درخواست همکاری
                          </span>
                        )}
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          coach.status === 'verified' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}>
                          {coach.status === 'verified' ? 'تایید شده (مخفی)' : 'در انتظار تایید'}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--label-2)] m-0 mt-0.5 truncate">
                        {coach.specialty || 'مربی تخصصی'} · تلفن: {coach.phone || 'ثبت‌نشده'}
                      </p>
                    </div>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold shrink-0">
                    <input
                      type="checkbox"
                      checked={coach.showInDedicatedSheet !== false}
                      onChange={() => toggleDedicatedSheet(coach)}
                      className="accent-[var(--acc)] cursor-pointer"
                    />
                    <span className="text-[11px] text-[var(--label-2)]">نمایش عمومی</span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)] flex-wrap">
                  {coach.status !== 'verified' && (
                    <button
                      type="button"
                      disabled={submittingId === coach.id}
                      onClick={() => handleApproveAndPublish(coach)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs border-0 cursor-pointer flex items-center gap-1"
                    >
                      <Icon name="check" size={13} />
                      <span>{submittingId === coach.id ? 'درحال ثبت...' : 'تایید و نمایش در لیست مربیان'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openCoachModal(coach)}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--surface)] text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-xs font-bold cursor-pointer flex items-center gap-1"
                  >
                    <Icon name="pencil" size={12} />
                    <span>تکمیل یا ویرایش دستی</span>
                  </button>
                  {handleToggleGhostMode && (
                    <button
                      type="button"
                      onClick={() => handleToggleGhostMode(coach)}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/25 border border-purple-500/30 text-xs font-bold cursor-pointer"
                      title="مشاهده پنل مربی به عنوان گوست"
                    >
                      👁 گوست
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Section: System Users with Coach Role */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0">کاربران دارای نقش مربیگری در سیستم</h3>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">کاربرانی که در سیستم اشتراک یا نقش «coach» به آنها اختصاص یافته است.</p>
          </div>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300">
            {toPersianDigits(coachUsers.length)} کاربر
          </span>
        </div>

        <div className="divide-y divide-[var(--sep)]">
          {coachUsers.map(u => {
            const linked = coaches.find(c => c.userId === u.id || c.id === u.coachId)
            const isPub = linked && linked.showInDedicatedSheet !== false && linked.status === 'verified'
            return (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-black shrink-0 border border-purple-500/20">🥋</div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-[var(--label)]">{u.name || 'کاربر بدون نام'}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-500/15 text-[var(--label-2)]">شناسه: {u.id}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isPub ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : linked ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}>
                        {isPub ? 'منتشرشده در لیست' : linked ? 'در انتظار تایید' : 'پروفایل ایجاد نشده'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--label-3)] mt-0.5 truncate">تلفن: {u.phone || 'ندارد'} · ایمیل: {u.email || 'ندارد'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {linked ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleDedicatedSheet(linked)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${isPub ? 'bg-rose-500/10 text-rose-600 border-rose-500/30' : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'}`}
                      >
                        {isPub ? 'مخفی از لیست عمومی' : 'نمایش در لیست عمومی'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openCoachModal(linked)}
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] text-xs font-bold cursor-pointer"
                      >
                        ویرایش مشخصات مربی
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCoachModal({ userId: u.id, name: u.name, phone: u.phone || '', email: u.email || '', specialty: 'مربی تخصصی بدنسازی و فیتنس', showInDedicatedSheet: true, status: 'verified' })}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer border-0 flex items-center gap-1 shadow-xs"
                    >
                      <Icon name="plus" size={13} />
                      <span>تکمیل دستی پروفایل مربی</span>
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
