import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import ComprehensiveBodyAnalysisSheet from '@domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'
import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import {
  PAGES,
  ROOT_GROUPS,
  pageVisible,
  SettingsAccountCard,
  SettingsAddonsCard,
  SettingsDedicatedCoachCard,
  SettingsTraineesCard,
  SettingsSubscriptionCard,
  SettingsReferralCard,
} from '@domains/settings/index.js'
import { useStore } from '@store/core/useStore.js'
import { isAdminSurfaceVisible } from '@app/lib/presenter.js'
import { PLAN_TIERS, getActivePlanTiers, effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import { profileOf, getQuestionnaireStats } from '@shared/lib/profile/profile-model.js'
import { getGhostCoach, isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { useUI } from '@store/ui/useUI.js'
import { Section, Row, Segmented } from '@shared/ui/controls.jsx'
import { todayGoalDetailSheet } from '@app/sheets.jsx'

export function SettingsRoot({
  S,
  update,
  ctx,
  preview,
  open,
  user,
  sync,
  home,
  nav: propNav,
  go,
  lang,
  signOutHere,
  toast,
  openComprehensiveAnalysisSheet: propOpenSheet,
  openDedicatedCoachSheet: propOpenCoachSheet,
  openHealthConnectSheet: propOpenHealthConnectSheet,
}) {
  const routerNav = useNavigate()
  const nav = propNav || routerNav
  const [showChangelogModal, setShowChangelogModal] = useState(false)
  const presenterMode = useStore(s => s.presenterMode)
  const showAdminSurfaces = isAdminSurfaceVisible({ user, presenterMode, localhost: isLocalhost() })

  const displayBadge = useMemo(() => {
    if (presenterMode) return null
    if (user?.badge && user.badge.title) return user.badge
    if (user?.admin) {
      return {
        id: 'admin_badge',
        title: user.adminRole === 'content_manager'
          ? 'مدیر محتوا'
          : user.adminRole === 'community_manager'
          ? 'مدیر اعضا'
          : user.adminRole === 'marketing_manager'
          ? 'مدیر مارکتینگ'
          : user.adminRole === 'support_auditor'
          ? 'ناظر سیستم'
          : 'مدیر کل',
        icon: 'crown',
        color: '#f59e0b',
        styleType: 'gold',
        effect: 'shimmer',
        description: 'مدیریت و راهبری سامانه بیو پاد',
      }
    }
    return null
  }, [presenterMode, user?.badge, user?.admin, user?.adminRole])

  const openHealthConnectSheet = propOpenHealthConnectSheet || (() => {
    useUI.getState().openSheet(close => (
      <HealthConnectModalSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
      />
    ))
  })

  const openComprehensiveAnalysisSheet = propOpenSheet || ((stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        toast={toast}
        close={close}
        isFa={lang === 'fa'}
        startAtStep={stepIndex}
      />
    ))
  })

  const openDedicatedCoachSheet = propOpenCoachSheet || (() => nav('/coaches'))
  const profile = profileOf(S, user)
  const questionnaireStats = getQuestionnaireStats(profile)
  const isQuestionnaireComplete = Boolean(profile.deepProfileDone || profile.fullAnalysisDone || questionnaireStats.isComplete)
  const ghostCoach = getGhostCoach()
  const isCoach = isCoachUser(user, S)
  const hasCoachRole = user?.role === 'coach' || user?.role === 'trainer'
  const canSeeCoachCard = !presenterMode && Boolean(user?.admin || isCoach || ghostCoach)
  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic

  const acct = DEMO ? { title: t('Demo'), sub: t('Example data, only in this browser.') }
    : user ? {
      title: user.name || profile.fullName || t('Account'),
      sub: sync && sync.status && sync.status !== 'ok' ? t('Sync needs a look') : MOBILE ? t('Synced with your server') : t('Account, devices and sync'),
    }
    : MOBILE ? { title: profile.fullName || t('This phone'), sub: t('All data stays on this phone') }
    : { title: profile.fullName || t('Guest'), sub: t('Your data lives on this device. Sign in to sync.') }

  const groupTitle = firstId => {
    const isFa = lang === 'fa'
    switch (firstId) {
      case 'workout': return isFa ? 'تمرین و هشدارها' : 'Training & alerts'
      case 'plan': return isFa ? 'برنامه و تجهیزات' : 'Plan & equipment'
      case 'look': return isFa ? 'ظاهر و مربی' : 'Appearance & coach'
      case 'data': return isFa ? 'داده‌ها و درباره برنامه' : 'Data & about'
      default: return undefined
    }
  }

  return (
    <div className="narrow settings-root">
      <div className="sp-root-header sp-root-hdr">
        <h1 className="sp-root-title">{t('Settings')}</h1>
        <button className="iconbtn sp-back active:scale-95" onClick={home} aria-label={t('Home')}>
          <Icon name="chevronLeft" /><span className="sr-only">{t('Home')}</span>
        </button>
      </div>
          {/* User Account & Questionnaire Card */}
          <SettingsAccountCard
            profile={profile}
            acct={acct}
            tier={tier}
            sync={sync}
            user={user}
            displayBadge={displayBadge}
            open={open}
            openComprehensiveAnalysisSheet={openComprehensiveAnalysisSheet}
            questionnaireStats={questionnaireStats}
            isQuestionnaireComplete={isQuestionnaireComplete}
            lang={lang}
          />

          {/* Quick links to screens that have no tab of their own */}
          <Section title={lang === 'fa' ? 'دسترسی سریع' : 'Quick access'}>
            <Row
              icon="target"
              title={lang === 'fa' ? 'هدف‌گذاری و تعهد روزانه' : 'Daily Goals & Commitment'}
              subtitle={lang === 'fa' ? 'جزئیات تعهد، اهداف روزانه، آب و عادت‌ها' : 'Daily commitment, goals, hydration & habits'}
              accessory="chevron"
              onClick={() => todayGoalDetailSheet()}
              className="sp-root-row"
            />
            <Row
              icon="trophy"
              title={lang === 'fa' ? 'چالش‌ها' : 'Challenges'}
              subtitle={lang === 'fa' ? 'چالش‌های ۳۰ روزه و برنامه‌های تحول' : '30-day challenges and transformation plans'}
              accessory="chevron"
              onClick={() => nav('/thirty-day-challenges')}
              className="sp-root-row"
            />
            <Row
              icon="video"
              title={lang === 'fa' ? 'دوره‌های ویدیویی' : 'Video courses'}
              subtitle={lang === 'fa' ? 'آموزش‌های ویدیویی بیوپاد و مربی‌ها؛ رایگان یا خرید تک‌دوره' : 'Video lessons from BioPad and coaches, free or single purchase'}
              accessory="chevron"
              onClick={() => nav('/video-courses')}
              className="sp-root-row"
            />
            <Row
              icon="shoppingBag"
              title={lang === 'fa' ? 'فروشگاه و مکمل‌ها' : 'Shop & Supplements'}
              subtitle={lang === 'fa' ? 'فروش مستقیم بیوپاد و مربیان: مکمل، مراقبت پوست، پوشاک و تجهیزات' : 'Direct from BioPad and coaches: supplements, skin care, gear & apparel'}
              accessory="chevron"
              onClick={() => nav('/shop')}
              className="sp-root-row"
            />
          </Section>

          {/* Add-ons & Marketplace Card */}
          <SettingsAddonsCard
            S={S}
            open={open}
            lang={lang}
          />

          {/* Dedicated Coach Card */}
          {!hasCoachRole && (
            <SettingsDedicatedCoachCard
              profile={profile}
              openDedicatedCoachSheet={openDedicatedCoachSheet}
              lang={lang}
            />
          )}

          {/* Coach & Trainees Portal Card */}
          <SettingsTraineesCard
            canSeeCoachCard={canSeeCoachCard}
            ghostCoach={ghostCoach}
            user={user}
            profile={profile}
            open={open}
            lang={lang}
          />

          {/* Subscription Card */}
          {!hasCoachRole && (
            <SettingsSubscriptionCard
              S={S}
              open={open}
              lang={lang}
            />
          )}

          {/* Referral & Rewards Card */}
          <SettingsReferralCard
            open={open}
            lang={lang}
          />

          {/* Standard Settings Groups */}
          {ROOT_GROUPS.map(g => g.filter(id => pageVisible(id, ctx))).filter(g => g.length).map(g => (
            <Section key={g[0]} title={groupTitle(g[0])}>
              {g.map(id => (
                <Row
                  key={id}
                  icon={PAGES[id].icon}
                  title={t(PAGES[id].title)}
                  value={preview[id]?.() || null}
                  accessory="chevron"
                  onClick={() => open(id)}
                  className="sp-root-row"
                />
              ))}
            </Section>
          ))}

          {/* Admin Panel Direct Entry (hidden in Presenter Mode) */}
          {showAdminSurfaces && (
            <Section title={lang === 'fa' ? 'مدیریت و کنترل سرور' : 'Administration'}>
              <Row
                icon="crown"
                iconTint="#0284C7"
                title={lang === 'fa' ? 'پنل مدیریت ادمین' : 'Admin dashboard'}
                subtitle={lang === 'fa' ? 'مدیریت کاربران، وضعیت هوش مصنوعی، کدهای دعوت و لاگ‌ها' : 'Users, AI Coach, invites and audit'}
                accessory="chevron"
                onClick={() => nav('/admin')}
                className="sp-root-row"
              />
              <Row
                icon="play"
                iconTint="#10B981"
                title={lang === 'fa' ? 'معرفی اپلیکیشن و تور امکانات (آنبوردینگ)' : 'App Tour & Intro Onboarding'}
                subtitle={lang === 'fa' ? 'آشنایی با قابلیت‌های کلیدی، ثبت کد معرف و معرفی بخش‌ها' : 'Explore core features, enter referral code & tour'}
                accessory="chevron"
                value={<span className="font-mono" dir="ltr">/welcome</span>}
                onClick={() => nav('/welcome?replay=1')}
                className="sp-root-row"
              />
              <Row
                icon="clipboard"
                iconTint="#F59E0B"
                title={lang === 'fa' ? 'مشاهده پرسشنامه ۱۷ مرحله‌ای (تست ادمین)' : 'View 17-step questionnaire (Admin test)'}
                subtitle={lang === 'fa' ? 'آنالیز فیزیولوژی، ترکیب بدنی و استانداردهای سلامت' : 'Full 17-step body & fitness analysis flow'}
                accessory="chevron"
                onClick={() => openComprehensiveAnalysisSheet(0)}
                className="sp-root-row"
              />
              <Row
                icon="sparkles"
                iconTint="#2563EB"
                title={lang === 'fa' ? 'آنبوردینگ ساخت کاراکتر ۳بعدی (فندق)' : '3D Companion Character Onboarding'}
                subtitle={lang === 'fa' ? 'پیش‌نمایش و شخصی‌سازی کاراکتر کیوت ۳بعدی، نام‌گذاری و انتخاب شخصیت' : 'Create & customize cute 3D companion mascot'}
                accessory="chevron"
                onClick={() => nav('/companion/onboarding')}
                className="sp-root-row"
              />
            </Section>
          )}

          <Section title={lang === 'fa' ? 'اطلاع‌رسانی و نسخه جدید' : 'Updates & Changelog'}>
            <Row
              icon="sparkles"
              iconTint="var(--acc)"
              title={lang === 'fa' ? 'تغییرات و امکانات نسخه جدید' : t("What's New in this Version")}
              subtitle={lang === 'fa' ? 'مشاهده قابلیت‌های اضافه شده و برنامه‌های آینده' : t('See latest updates and upcoming roadmap')}
              accessory="chevron"
              onClick={() => setShowChangelogModal(true)}
              className="sp-root-row"
            />
          </Section>

          {/* Logout Button */}
          {user && !DEMO && !presenterMode && (
            <div className="mt-6 mb-2">
              <button
                type="button"
                onClick={signOutHere}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 font-extrabold text-[13px] transition-all border border-red-500/20 active:scale-[0.98] cursor-pointer"
              >
                <Icon name="signOut" style={{ fontSize: 16 }} />
                <span>{lang === 'fa' ? 'خروج از حساب' : t('Sign out')}</span>
              </button>
            </div>
          )}

          {/* Disclaimer & Version Note */}
          <div className="text-center text-[11px] text-[var(--label-3)] py-3 px-4 leading-relaxed font-medium">
            {lang === 'fa'
              ? 'نسخه‌ی ۱٫۸٫۰ — بیوپاد ابزار پایش سلامت و عملکرد ورزشی است و جایگزین توصیه‌ی مستقیم پزشک نیست.'
              : 'BioPad is a health & athletic performance monitoring tool and does not replace medical advice.'}
          </div>
          <div className="dim small sp-version">
            {lang === 'fa' ? 'بیو پاد · BioPad v' + __APP_VERSION__ : 'openGym v' + __APP_VERSION__}
          </div>

          {showChangelogModal && (
            <ChangelogModal
              isOpen={showChangelogModal}
              onClose={() => setShowChangelogModal(false)}
            />
          )}
    </div>
  )
}
export default SettingsRoot
