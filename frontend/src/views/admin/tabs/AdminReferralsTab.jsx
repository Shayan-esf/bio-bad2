import React, { useEffect, useState, useCallback } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { REFERRAL_MILESTONES } from '@domains/referral/index.js'

function OfferFormSheet({ close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    titleFa: '',
    titleEn: '',
    descriptionFa: '',
    tokensCost: 1,
    rewardType: 'subscription_days',
    tier: 'plus',
    days: 7,
    active: true,
  })

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.titleFa.trim()) {
      return toast('عنوان فارسی الزامی است')
    }
    try {
      setSubmitting(true)
      await api('/api/admin/referrals/offers', {
        method: 'POST',
        body: JSON.stringify({
          offer: {
            ...form,
            tokensCost: Math.max(1, Number(form.tokensCost) || 1),
            days: Math.max(1, Number(form.days) || 1),
          },
        }),
      })
      toast('آفر پاداش با موفقیت ثبت شد')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ایجاد آفر جدید')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--separator)]/50">
        <h3 className="font-black text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="gift" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>تعریف آفر پاداش توکنی جدید</span>
        </h3>
        <button
          type="button"
          onClick={close}
          className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
        >
          <Icon name="x" style={{ fontSize: 16 }} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 mt-4 text-xs font-medium">
        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">عنوان فارسی آفر:</label>
          <input
            type="text"
            required
            placeholder="مثال: ۱۵ روز اشتراک طلایی"
            value={form.titleFa}
            onChange={e => setForm({ ...form, titleFa: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">عنوان انگلیسی (اختیاری):</label>
          <input
            type="text"
            placeholder="e.g. 15 Days Gold Plan"
            value={form.titleEn}
            onChange={e => setForm({ ...form, titleEn: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
            dir="ltr"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[var(--label-2)] mb-1 font-bold">هزینه توکن:</label>
            <input
              type="number"
              min="1"
              required
              value={form.tokensCost}
              onChange={e => setForm({ ...form, tokensCost: e.target.value })}
              className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            />
          </div>
          <div>
            <label className="block text-[var(--label-2)] mb-1 font-bold">تعداد روز اشتراک:</label>
            <input
              type="number"
              min="1"
              required
              value={form.days}
              onChange={e => setForm({ ...form, days: e.target.value })}
              className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">سطح پلن اعطایی:</label>
          <select
            value={form.tier}
            onChange={e => setForm({ ...form, tier: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          >
            <option value="plus">پلاس (Plus)</option>
            <option value="pro">حرفه‌ای (Pro)</option>
          </select>
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">توضیحات فارسی:</label>
          <textarea
            rows="2"
            placeholder="دسترسی به تمامی امکانات پایش سلامت و آنالیز..."
            value={form.descriptionFa}
            onChange={e => setForm({ ...form, descriptionFa: e.target.value })}
            className="w-full py-2 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--separator)]/50">
          <Button type="button" variant="secondary" onClick={close}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="bg-amber-500 hover:bg-amber-600 border-none">
            {submitting ? 'در حال ثبت...' : 'ثبت و انتشار آفر'}
          </Button>
        </div>
      </form>
    </div>
  )
}

function AdjustTokensSheet({ targetUser, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [delta, setDelta] = useState(1)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      setSubmitting(true)
      await api('/api/admin/referrals/adjust-tokens', {
        method: 'POST',
        body: JSON.stringify({
          userId: targetUser.userId || targetUser.id,
          deltaTokens: Number(delta) || 0,
          reason,
        }),
      })
      toast('موجودی توکن کاربر با موفقیت تغییر کرد')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در تغییر موجودی توکن')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-sm p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--separator)]/50">
        <h3 className="font-black text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="star" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>تنظیم دستی توکن پاداش</span>
        </h3>
        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Icon name="xmark" style={{ fontSize: 14 }} />
        </button>
      </div>

      <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--separator)]/40 text-xs space-y-1">
        <div className="font-bold text-[var(--label)]">{targetUser.name || 'کاربر بیوپاد'}</div>
        <div className="text-[var(--label-2)] text-[11px]">موجودی فعلی: <span className="font-bold text-amber-500">{toPersianDigits(targetUser.referralTokens || targetUser.tokensBalance || 0)} توکن</span></div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">میزان تغییر (مثبت یا منفی):</label>
          <input
            type="number"
            required
            value={delta}
            onChange={e => setDelta(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">علت تغییر (اختیاری):</label>
          <input
            type="text"
            placeholder="مثال: پاداش جشنواره، تصحیح خطا..."
            value={reason}
            onChange={e => setReason(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={close}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="bg-amber-500 hover:bg-amber-600 border-none">
            {submitting ? 'در حال ثبت...' : 'اعمال تغییرات'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function AdminReferralsTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [activeSubTab, setActiveSubTab] = useState('leaderboard') // leaderboard | offers | logs

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/referrals/stats')
      setData(res)
    } catch (e) {
      toast(e.message || 'خطا در بارگذاری آمار ریفرال')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleToggleOffer = async offerId => {
    try {
      await api('/api/admin/referrals/offers', {
        method: 'POST',
        body: JSON.stringify({ toggleId: offerId, toggleOfferId: offerId }),
      })
      toast('وضعیت آفر با موفقیت بروزرسانی شد')
      loadData()
    } catch (e) {
      toast(e.message || 'خطا در تغییر وضعیت آفر')
    }
  }

  const openAddOffer = () => {
    openSheet(close => <OfferFormSheet close={close} onSaved={loadData} />, { kind: 'center' })
  }

  const openAdjustTokens = targetUser => {
    openSheet(close => <AdjustTokensSheet targetUser={targetUser} close={close} onSaved={loadData} />, { kind: 'center' })
  }

  const copyText = (text, label = 'متن') => {
    navigator.clipboard?.writeText(text).catch(() => {})
    toast(`${label} کپی شد`)
  }

  const getAmbassadorBadge = count => {
    const sorted = [...REFERRAL_MILESTONES].reverse()
    const milestone = sorted.find(m => count >= m.minInvites)
    if (!milestone) return { title: 'عضو فعال', color: '#64748b' }
    return { title: milestone.titleFa.split(':')[1]?.trim() || milestone.titleFa, color: milestone.color }
  }

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Header with Title & Refresh */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 border border-amber-500/20">
        <div>
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-extrabold text-base">
            <Icon name="gift" style={{ fontSize: 20 }} />
            <h2>سیستم معرف‌ها، توکن‌های پاداش و بازاریابی ارجاعی</h2>
          </div>
          <p className="text-xs text-[var(--label-2)] mt-1 leading-relaxed">
            مدیریت کامل لیدربورد معرف‌ها، کنترل توکن‌های پاداش، رهگیری تخفیف ۲۰٪ کاربران جدید و تنظیم کاتالوگ آفرها
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <Button variant="secondary" onClick={loadData} disabled={loading} className="text-xs">
            <Icon name="refresh" className={loading ? 'animate-spin' : ''} style={{ fontSize: 13 }} />
            <span>بروزرسانی داده‌ها</span>
          </Button>
          <Button variant="primary" onClick={openAddOffer} className="text-xs bg-amber-500 hover:bg-amber-600 border-none">
            <Icon name="plus" style={{ fontSize: 13 }} />
            <span>آفر پاداش جدید</span>
          </Button>
        </div>
      </div>

      {/* 2. KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>کل دعوت‌های ثبت‌شده</span>
            <span className="p-1.5 rounded-lg bg-sky-500/15 text-sky-500"><Icon name="users" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-[var(--label)]">
            {toPersianDigits(data?.totalReferrals ?? 0)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">کاربران ثبت‌نام شده با کد معرف</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>توکن‌های پاداش توزیع‌شده</span>
            <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-500"><Icon name="gift" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-amber-500">
            {toPersianDigits(data?.totalTokensIssued ?? 0)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">۱ توکن به ازای هر دعوت موفق</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>توکن‌های بازخرید شده</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500"><Icon name="check" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-emerald-500">
            {toPersianDigits(data?.totalTokensRedeemed ?? 0)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">تبدیل شده به پلن اشتراک</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>سفیران و مروجان فعال</span>
            <span className="p-1.5 rounded-lg bg-purple-500/15 text-purple-500"><Icon name="star" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-[var(--label)]">
            {toPersianDigits(data?.topReferrers?.length ?? 0)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">کاربران دارای حداقل ۱ دعوت موفق</div>
        </div>
      </div>

      {/* 3. Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--separator)] pb-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveSubTab('leaderboard')}
          className={`flex items-center gap-1.5 py-2 px-3.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'leaderboard'
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="chartLine" style={{ fontSize: 14 }} />
          <span>برترین معرف‌ها (لیدربورد)</span>
          <span className="px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 text-[10px]">
            {toPersianDigits(data?.topReferrers?.length || 0)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('offers')}
          className={`flex items-center gap-1.5 py-2 px-3.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'offers'
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="tag" style={{ fontSize: 14 }} />
          <span>کاتالوگ آفرهای توکن</span>
          <span className="px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 text-[10px]">
            {toPersianDigits(data?.offers?.length || 0)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('logs')}
          className={`flex items-center gap-1.5 py-2 px-3.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'logs'
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="clipboard" style={{ fontSize: 14 }} />
          <span>لاگ‌های اخیر ثبت‌نام</span>
          <span className="px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 text-[10px]">
            {toPersianDigits(data?.recentReferrals?.length || 0)}
          </span>
        </button>
      </div>

      {/* 4. Tab Content: Leaderboard */}
      {activeSubTab === 'leaderboard' && (
        <div className="rounded-2xl border border-[var(--separator)]/70 bg-[var(--surface)] overflow-hidden shadow-xs">
          <div className="p-4 border-b border-[var(--separator)]/60 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[var(--label)] flex items-center gap-2">
              <Icon name="trophy" className="text-amber-500" style={{ fontSize: 16 }} />
              <span>جدول رده‌بندی سفیران و معرف‌های برتر</span>
            </h3>
            <span className="text-[11px] text-[var(--label-3)]">مرتب‌سازی بر اساس بیشترین تعداد دعوت موفق</span>
          </div>

          {(!data?.topReferrers || data.topReferrers.length === 0) ? (
            <div className="p-12 text-center text-[var(--label-3)] text-xs">
              <Icon name="users" style={{ fontSize: 32 }} className="mx-auto mb-2 opacity-40" />
              هنوز کاربری دعوتی ثبت نکرده است.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-[var(--separator)]/40 bg-[var(--surface-2)]/60 text-[var(--label-2)] font-bold">
                    <th className="py-3 px-4 w-12 text-center">رتبه</th>
                    <th className="py-3 px-4">نام و مشخصات کاربر</th>
                    <th className="py-3 px-4">کد معرف اختصاصی</th>
                    <th className="py-3 px-4 text-center">تعداد دعوت موفق</th>
                    <th className="py-3 px-4 text-center">موجودی توکن</th>
                    <th className="py-3 px-4 text-center">سطح سفیر</th>
                    <th className="py-3 px-4 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--separator)]/30 font-medium">
                  {data.topReferrers.map((ref, idx) => {
                    const badge = getAmbassadorBadge(ref.totalReferredCount || 0)
                    return (
                      <tr key={ref.id || idx} className="hover:bg-[var(--surface-2)]/40 transition-colors">
                        <td className="py-3.5 px-4 text-center font-black">
                          {idx === 0 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-black text-[11px] font-black shadow-xs">🥇</span>
                          ) : idx === 1 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-black text-[11px] font-black shadow-xs">🥈</span>
                          ) : idx === 2 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-white text-[11px] font-black shadow-xs">🥉</span>
                          ) : (
                            <span className="text-[var(--label-3)] font-mono">{toPersianDigits(idx + 1)}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-[var(--label)] text-xs">{ref.name || 'کاربر بدون نام'}</div>
                          <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5" dir="ltr">{ref.phone || 'بدون شماره'}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => copyText(ref.referralCode, 'کد معرف')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--separator)]/80 hover:border-amber-500/50 text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 cursor-pointer active:scale-95 transition-all"
                            title="برای کپی کلیک کنید"
                          >
                            <span>{ref.referralCode}</span>
                            <Icon name="copy" style={{ fontSize: 10 }} />
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-extrabold text-xs">
                            {toPersianDigits(ref.totalReferredCount || 0)} نفر
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-extrabold text-amber-500">
                          {toPersianDigits(ref.referralTokens || 0)} 🪙
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold"
                            style={{ backgroundColor: `${badge.color}20`, color: badge.color }}
                          >
                            {badge.title}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => openAdjustTokens(ref)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-[11px] font-bold active:scale-95 transition-all cursor-pointer"
                            title="تنظیم دستی موجودی توکن"
                          >
                            <Icon name="edit" style={{ fontSize: 11 }} />
                            <span>تنظیم توکن</span>
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. Tab Content: Offers Catalog */}
      {activeSubTab === 'offers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[var(--label)] flex items-center gap-2">
              <Icon name="tag" className="text-amber-500" style={{ fontSize: 16 }} />
              <span>لیست جوایز و آفرهای توکنی فعال در صفحه ریفرال</span>
            </h3>
            <Button variant="primary" onClick={openAddOffer} className="text-xs bg-amber-500 hover:bg-amber-600 border-none">
              <Icon name="plus" style={{ fontSize: 12 }} />
              <span>افزودن پاداش جدید</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(data?.offers || []).map(offer => (
              <div
                key={offer.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  offer.active
                    ? 'bg-[var(--surface)] border-[var(--separator)]/80 shadow-xs'
                    : 'bg-[var(--surface-2)]/50 border-dashed border-[var(--separator)] opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 font-black text-xs">
                      {toPersianDigits(offer.tokensCost)} توکن
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer.id)}
                      className={`text-[10.5px] px-2 py-0.5 rounded-full font-bold cursor-pointer transition-all ${
                        offer.active
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-red-500/15 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {offer.active ? 'فعال در کاتالوگ' : 'غیرفعال'}
                    </button>
                  </div>
                  <h4 className="font-extrabold text-[13px] text-[var(--label)]">{offer.titleFa}</h4>
                  <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">{offer.titleEn}</div>
                  <p className="text-xs text-[var(--label-2)] mt-2 leading-relaxed">
                    {offer.descriptionFa || 'بدون توضیحات'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--separator)]/40 flex items-center justify-between text-[11px] text-[var(--label-3)]">
                  <span>مدت اعتبار: {toPersianDigits(offer.days)} روز</span>
                  <span className="uppercase font-mono font-bold text-sky-500">{offer.tier}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Tab Content: Logs */}
      {activeSubTab === 'logs' && (
        <div className="rounded-2xl border border-[var(--separator)]/70 bg-[var(--surface)] overflow-hidden shadow-xs">
          <div className="p-4 border-b border-[var(--separator)]/60 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[var(--label)] flex items-center gap-2">
              <Icon name="clipboard" className="text-amber-500" style={{ fontSize: 16 }} />
              <span>لاگ آخرین رویدادهای ثبت‌نام با کد معرف</span>
            </h3>
            <span className="text-[11px] text-[var(--label-3)]">نمایش ۲۰ ردیف اخیر</span>
          </div>

          {(!data?.recentReferrals || data.recentReferrals.length === 0) ? (
            <div className="p-12 text-center text-[var(--label-3)] text-xs">
              <Icon name="clipboard" style={{ fontSize: 32 }} className="mx-auto mb-2 opacity-40" />
              هنوز هیچ ثبت‌نامی از طریق کد معرف ثبت نشده است.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-[var(--separator)]/40 bg-[var(--surface-2)]/60 text-[var(--label-2)] font-bold">
                    <th className="py-3 px-4">تاریخ و زمان</th>
                    <th className="py-3 px-4">معرف (دعوت‌کننده)</th>
                    <th className="py-3 px-4">کاربر جدید (دعوت‌شده)</th>
                    <th className="py-3 px-4">کد معرف استفاده‌شده</th>
                    <th className="py-3 px-4 text-center">تخفیف ۲۰٪ اولین خرید</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--separator)]/30 font-medium">
                  {data.recentReferrals.map((log, idx) => (
                    <tr key={log.id || idx} className="hover:bg-[var(--surface-2)]/40 transition-colors">
                      <td className="py-3 px-4 text-[var(--label-2)] font-mono text-[11px]">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString('fa-IR') : '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-[var(--label)]">
                        {log.referrerName || '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-sky-600 dark:text-sky-400">
                        {log.referredUserName || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-500">
                        {log.referralCode}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-bold">
                          فعال شد
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
