import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'

import ReferralShareCard from './ReferralShareCard.jsx'
import ReferralStatsCard from './ReferralStatsCard.jsx'
import ReferralCalculatorCard from './ReferralCalculatorCard.jsx'
import ReferralOffersCatalog from './ReferralOffersCatalog.jsx'
import ReferralLeaderboardCard from './ReferralLeaderboardCard.jsx'
import ReferralHistoryList from './ReferralHistoryList.jsx'

const FALLBACK_OFFERS = [
  {
    id: 'offer_plus_7d',
    titleFa: '۷ روز اشتراک پلاس رایگان',
    titleEn: '7 Days Free Plus',
    descriptionFa: 'دسترسی کامل به آنالیزهای سلامت و هوش مصنوعی',
    tokensCost: 1,
    days: 7,
    active: true,
  },
  {
    id: 'offer_pro_30d',
    titleFa: '۱ ماه اشتراک حرفه‌ای (Pro)',
    titleEn: '1 Month Pro Plan',
    descriptionFa: 'دسترسی نامحدود به تمامی امکانات پلتفرم',
    tokensCost: 3,
    days: 30,
    active: true,
  },
  {
    id: 'offer_vip_90d',
    titleFa: '۳ ماه پکیج کامل VIP',
    titleEn: '3 Months VIP Package',
    descriptionFa: 'اشتراک ۳ ماهه ویژه با پشتیبانی مربی اختصاصی',
    tokensCost: 5,
    days: 90,
    active: true,
  },
]

export default function ReferralView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isGuest, setIsGuest] = useState(false)
  const [data, setData] = useState({
    referralCode: user?.referralCode || '',
    referralTokens: user?.referralTokens || 0,
    totalReferredCount: 0,
    referrals: [],
    leaderboard: [],
    offers: FALLBACK_OFFERS,
  })

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api('/api/referrals/me')
      if (res?.ok) {
        setIsGuest(false)
        setData({
          referralCode: res.referralCode || user?.referralCode || '',
          referralTokens: res.referralTokens || 0,
          totalReferredCount: res.totalReferredCount || 0,
          referrals: res.referrals || [],
          leaderboard: res.leaderboard || [],
          offers: Array.isArray(res.offers) && res.offers.length > 0 ? res.offers : FALLBACK_OFFERS,
        })
      }
    } catch (err) {
      if (err.message?.includes('Authentication') || err.status === 401) {
        setIsGuest(true)
        setData(prev => ({
          ...prev,
          referralCode: user?.referralCode || 'BIOPOD-VIP',
          referralTokens: user?.referralTokens || 0,
          offers: prev.offers.length > 0 ? prev.offers : FALLBACK_OFFERS,
        }))
      } else {
        setError(err.message || (isFa ? 'خطا در بارگذاری اطلاعات ریفرال' : 'Failed to load referral data'))
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRedeemSuccess = (res) => {
    if (res?.remainingTokens != null) {
      setData(prev => ({ ...prev, referralTokens: res.remainingTokens }))
    } else {
      loadData()
    }
  }

  return (
    <div className="referral-page-view narrow pb-16">
      <SubPageHeader
        title={isFa ? 'سیستم دعوت و پاداش' : 'Referrals & Rewards'}
        onBack={() => nav(-1)}
      />

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-[var(--label-2)]">
            {isFa ? 'در حال دریافت اطلاعات معرف…' : 'Loading referral stats…'}
          </span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-center space-y-3 my-6">
          <Icon name="alert" size={24} className="text-red-500 mx-auto" />
          <p className="text-xs text-red-600 dark:text-red-400 font-bold">{error}</p>
          <button
            type="button"
            onClick={loadData}
            className="px-4 py-2 rounded-xl bg-red-500 text-white font-bold text-xs active:scale-95 transition-all"
          >
            {isFa ? 'تلاش مجدد' : 'Try Again'}
          </button>
        </div>
      ) : (
        <div className="space-y-5 mt-3">
          {/* Guest/Unauthenticated notice banner if running without session */}
          {isGuest && (
            <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent border border-amber-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
                  <Icon name="lock" size={18} />
                </div>
                <div>
                  <div className="text-sm font-black text-[var(--label)]">
                    {isFa ? 'حالت پیش‌نمایش: برای دریافت پاداش‌ها وارد شوید' : 'Preview Mode: Sign in to activate'}
                  </div>
                  <div className="text-xs text-[var(--label-2)] mt-0.5">
                    {isFa
                      ? 'با ورود یا ثبت‌نام، کد اختصاصی شما ثبت شده و توکن‌ها ذخیره می‌شوند.'
                      : 'Sign in to save your personal referral code and claim tokens.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => nav('/login')}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 active:scale-95 transition-all shrink-0 text-center"
              >
                {isFa ? 'ورود / ثبت‌نام' : 'Sign In / Register'}
              </button>
            </div>
          )}

          {/* 1. Share Card with Code, QR, Social Share & Vanity Customization */}
          <ReferralShareCard
            referralCode={data.referralCode}
            referralTokens={data.referralTokens}
            totalReferredCount={data.totalReferredCount}
            toast={toast}
            isFa={isFa}
            onCodeUpdated={newCode => setData(prev => ({ ...prev, referralCode: newCode }))}
          />

          {/* 2. Stats & Milestone Tier Progress */}
          <ReferralStatsCard
            referralTokens={data.referralTokens}
            totalReferredCount={data.totalReferredCount}
            isFa={isFa}
          />

          {/* 3. List of Successfully Referred Friends & Codes */}
          <ReferralHistoryList
            referrals={data.referrals}
            referralCode={data.referralCode}
            referralTokens={data.referralTokens}
            totalReferredCount={data.totalReferredCount}
            isFa={isFa}
          />

          {/* 4. Catalog of Offers to Spend Tokens */}
          <ReferralOffersCatalog
            offers={data.offers}
            userTokens={data.referralTokens}
            onRedeemSuccess={handleRedeemSuccess}
            toast={toast}
            isFa={isFa}
          />

          {/* 5. Interactive Reward Value Calculator */}
          <ReferralCalculatorCard isFa={isFa} />

          {/* 6. Community Ambassadors Leaderboard */}
          <ReferralLeaderboardCard
            leaderboard={data.leaderboard}
            isFa={isFa}
          />
        </div>
      )}
    </div>
  )
}
