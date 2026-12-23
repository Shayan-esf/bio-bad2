import { useEffect, useState, useCallback } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { REFERRAL_MILESTONES } from '@domains/referral/index.js'
import { OfferFormSheet, AdjustTokensSheet } from './ReferralOfferModals.jsx'
import { ReferralOffersTab, ReferralLogsTab } from './ReferralLogsAndOffersTabs.jsx'

export default function AdminReferralsTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [activeSubTab, setActiveSubTab] = useState('leaderboard')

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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>کل دعوت‌های ثبت‌شده</span>
            <span className="p-1.5 rounded-lg bg-sky-500/15 text-sky-500"><Icon name="users" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-[var(--label)]">{toPersianDigits(data?.totalReferrals ?? 0)}</div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">کاربران ثبت‌نام شده با کد معرف</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>توکن‌های پاداش توزیع‌شده</span>
            <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-500"><Icon name="gift" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-amber-500">{toPersianDigits(data?.totalTokensIssued ?? 0)}</div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">۱ توکن به ازای هر دعوت موفق</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>توکن‌های بازخرید شده</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500"><Icon name="check" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-emerald-500">{toPersianDigits(data?.totalTokensRedeemed ?? 0)}</div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">تبدیل شده به پلن اشتراک</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--separator)]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[var(--label-2)] text-xs font-semibold mb-2">
            <span>سفیران و مروجان فعال</span>
            <span className="p-1.5 rounded-lg bg-purple-500/15 text-purple-500"><Icon name="star" style={{ fontSize: 14 }} /></span>
          </div>
          <div className="text-2xl font-black text-[var(--label)]">{toPersianDigits(data?.topReferrers?.length ?? 0)}</div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-1">کاربران دارای حداقل ۱ دعوت موفق</div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-[var(--separator)] pb-2 text-xs font-bold">
        {[
          { id: 'leaderboard', icon: 'chartLine', label: 'برترین معرف‌ها (لیدربورد)', count: data?.topReferrers?.length || 0 },
          { id: 'offers', icon: 'tag', label: 'کاتالوگ آفرهای توکن', count: data?.offers?.length || 0 },
          { id: 'logs', icon: 'clipboard', label: 'لاگ‌های اخیر ثبت‌نام', count: data?.recentReferrals?.length || 0 },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id)}
            className={`flex items-center gap-1.5 py-2 px-3.5 rounded-xl transition-all cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-extrabold'
                : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <Icon name={tab.icon} style={{ fontSize: 14 }} />
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 text-[10px]">
              {toPersianDigits(tab.count)}
            </span>
          </button>
        ))}
      </div>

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
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : (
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

      {activeSubTab === 'offers' && (
        <ReferralOffersTab offers={data?.offers || []} onAddOffer={openAddOffer} onToggleOffer={handleToggleOffer} />
      )}

      {activeSubTab === 'logs' && (
        <ReferralLogsTab recentReferrals={data?.recentReferrals || []} />
      )}
    </div>
  )
}
