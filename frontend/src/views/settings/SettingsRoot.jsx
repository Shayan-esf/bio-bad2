import React, { useState } from 'react'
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
  searchSettings,
  lastQueryFor,
  rememberLastQuery,
  SettingsAccountCard,
  SettingsAddonsCard,
  SettingsDedicatedCoachCard,
  SettingsTraineesCard,
  SettingsSubscriptionCard,
  SettingsReferralCard,
} from '@domains/settings/index.js'
import { PLAN_TIERS, getActivePlanTiers, effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import { profileOf, getQuestionnaireStats } from '@shared/lib/profile/profile-model.js'
import { getGhostCoach, isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { useUI } from '@store/ui/useUI.js'
import { Section, Row, Segmented, SearchField } from '@shared/ui/controls.jsx'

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
  const canSeeCoachCard = Boolean(user?.admin || isCoach || ghostCoach)
  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic

  const [key] = useState(() => window.history.state?.key || null)
  const [q, setQ] = useState(() => lastQueryFor(key))
  const set = v => { rememberLastQuery(v, key); setQ(v) }
  const hits = q.trim() ? searchSettings(q, ctx) : null

  const acct = DEMO ? { title: t('Demo'), sub: t('Example data, only in this browser.') }
    : user ? {
      title: user.name || profile.fullName || t('Account'),
      sub: sync && sync.status && sync.status !== 'ok' ? t('Sync needs a look') : MOBILE ? t('Synced with your server') : t('Account, devices and sync'),
    }
    : MOBILE ? { title: profile.fullName || t('This phone'), sub: t('All data stays on this phone') }
    : { title: profile.fullName || t('Guest'), sub: t('Your data lives on this device. Sign in to sync.') }

  return (
    <div className="narrow">
      <div className="sp-root-header sp-root-hdr">
        <h1 className="sp-root-title">{t('Settings')}</h1>
        <button className="iconbtn sp-back active:scale-95" onClick={home} aria-label={t('Home')}>
          <Icon name="chevronRight" /><span className="sr-only">{t('Home')}</span>
        </button>
      </div>

      <div className="sp-search">
        <SearchField
          value={q}
          onChange={e => set(e.target.value)}
          onClear={() => set('')}
          placeholder={t('Search…')}
          aria-label={t('Search settings')}
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
        />
      </div>

      {hits ? (
        hits.length ? (
          <Section title={tn('{0} result', '{0} results', hits.length)}>
            {hits.slice(0, 40).map(h => (
              <Row
                key={h.page + ':' + h.title}
                icon={h.icon}
                iconTint={h.tint}
                title={h.label}
                subtitle={h.trail}
                accessory="chevron"
                onClick={() => go(h)}
              />
            ))}
          </Section>
        ) : (
          <div className="sp-empty">{t('No setting matches “{0}”.', q.trim())}</div>
        )
      ) : (
        <>
          {/* Theme Quick Switcher (commented out temporarily) */}
          {/* <div className="card card-sleep" style={{ padding: '16px 18px', marginBottom: 16 }}>
            <div className="row between" style={{ gap: 12, alignItems: 'center' }}>
              <div className="row" style={{ gap: 14, alignItems: 'center' }}>
                <span className="card-icon-squircle blue">
                  <Icon name="palette" />
                </span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{t('Theme')}</span>
              </div>
              <Segmented
                className="seg-inline seg-theme"
                options={[
                  { value: 'light', icon: 'sun', 'aria-label': t('Light'), title: t('Light') },
                  { value: 'dark', icon: 'moon', 'aria-label': t('Dark'), title: t('Dark') },
                  { value: 'system', icon: 'mobile', 'aria-label': t('System'), title: t('System') },
                ]}
                value={S.theme || 'light'}
                onChange={v => update(s => { s.theme = v })}
              />
            </div>
          </div> */}

          {/* User Account & Questionnaire Card */}
          <SettingsAccountCard
            profile={profile}
            acct={acct}
            tier={tier}
            sync={sync}
            user={user}
            open={open}
            openComprehensiveAnalysisSheet={openComprehensiveAnalysisSheet}
            questionnaireStats={questionnaireStats}
            isQuestionnaireComplete={isQuestionnaireComplete}
            lang={lang}
          />

          {/* Quick links to screens that have no tab of their own */}
          <Section title={lang === 'fa' ? 'دسترسی سریع' : 'Quick access'}>
            <Row
              icon="dumbbell"
              iconTint="#EA580C"
              title={lang === 'fa' ? 'شروع تمرین' : 'Start a workout'}
              subtitle={lang === 'fa' ? 'تمرین امروز یا جلسهٔ نیمه‌کاره را ادامه بده' : "Start today's session or continue one in progress"}
              accessory="chevron"
              onClick={() => nav('/workout')}
              className="sp-root-row"
            />
            <Row
              icon="trophy"
              iconTint="#F59E0B"
              title={lang === 'fa' ? 'چالش‌ها' : 'Challenges'}
              subtitle={lang === 'fa' ? 'چالش‌های ۳۰ روزه و برنامه‌های تحول' : '30-day challenges and transformation plans'}
              accessory="chevron"
              onClick={() => nav('/thirty-day-challenges')}
              className="sp-root-row"
            />
            <Row
              icon="video"
              iconTint="var(--purple)"
              title={lang === 'fa' ? 'دوره‌های ویدیویی' : 'Video courses'}
              subtitle={lang === 'fa' ? 'آموزش‌های ویدیویی بیوپاد و مربی‌ها؛ رایگان یا خرید تک‌دوره' : 'Video lessons from BioPad and coaches, free or single purchase'}
              accessory="chevron"
              onClick={() => nav('/video-courses')}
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
          <SettingsDedicatedCoachCard
            profile={profile}
            openDedicatedCoachSheet={openDedicatedCoachSheet}
            lang={lang}
          />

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
          <SettingsSubscriptionCard
            S={S}
            open={open}
            lang={lang}
          />

          {/* Referral & Rewards Card */}
          <SettingsReferralCard
            open={open}
            lang={lang}
          />

          {/* Standard Settings Groups */}
          {ROOT_GROUPS.map(g => g.filter(id => pageVisible(id, ctx))).filter(g => g.length).map(g => (
            <Section key={g[0]}>
              {g.map(id => (
                <Row
                  key={id}
                  icon={PAGES[id].icon}
                  iconTint={PAGES[id].tint}
                  title={t(PAGES[id].title)}
                  value={preview[id]?.() || null}
                  accessory="chevron"
                  onClick={() => open(id)}
                  className="sp-root-row"
                />
              ))}
            </Section>
          ))}

          {/* Admin Panel Direct Entry */}
          {(user?.admin || isLocalhost()) && (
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
              title={lang === 'fa' ? 'تغییرات و امکانات نسخه جدید (Changelog)' : t("What's New in this Version")}
              subtitle={lang === 'fa' ? 'مشاهده قابلیت‌های اضافه شده و برنامه‌های آینده' : t('See latest updates and upcoming roadmap')}
              accessory="chevron"
              onClick={() => setShowChangelogModal(true)}
              className="sp-root-row"
            />
          </Section>

          {/* Logout Button */}
          {user && !DEMO && (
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
        </>
      )}
    </div>
  )
}
export default SettingsRoot
