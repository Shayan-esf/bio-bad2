import { DEFAULT_AVATAR_ID } from '@shared/lib/profile/profile-model.js'
import './account-hero.css'
import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'
import SettingsIllustration from './SettingsIllustration.jsx'
import { SubscriptionGem } from '@domains/subscription/index.js'
import { activeAddonsCount } from '@domains/addons/lib/addon-store.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveSubscription, getActivePlanTiers, PLAN_TIERS } from '@domains/subscription/lib/subscription.js'
import { Section } from '@shared/ui/controls.jsx'

export function SettingsAccountCard({
  profile,
  acct,
  sync,
  user,
  displayBadge,
  open,
  openComprehensiveAnalysisSheet,
  questionnaireStats,
  isQuestionnaireComplete,
  lang,
}) {
  const isFa = lang === 'fa'
  const format = value => isFa ? toPersianDigits(value) : String(value)
  const { completedCount, total, remainingCount, percent, firstIncompleteStep } = questionnaireStats
  const started = completedCount > 0
  const progressText = isFa
    ? `${format(completedCount)} از ${format(total)} سؤال پاسخ داده شده`
    : `${completedCount} of ${total} answered`
  const needsSyncReview = Boolean(sync?.status && sync.status !== 'ok')

  return (
    <Section>
      <div className="account-hero">
        <button
          type="button"
          className="sp-acct account-cover flex-wrap w-full cursor-pointer text-start group"
          onClick={() => open('account')}
        >
          <CharacterAvatar id={profile.avatarId || DEFAULT_AVATAR_ID} src={profile.photoUrl} size={68} ring={false} className="account-avatar" />
          <span className="min-w-0 flex-1 pe-[23%]">
            <span className="flex items-center gap-1.5">
              <span className="lrow-t account-name min-w-0">{acct.title}</span>
              {displayBadge && <UserExclusiveBadge badge={displayBadge} iconOnly size="sm" interactive={false} className="flex-none" />}
            </span>
            <span className="lrow-s mt-1 flex items-start gap-1.5">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${needsSyncReview ? 'bg-amber-300' : user ? 'bg-emerald-300' : 'bg-slate-300'}`} aria-hidden="true" />
              <span className="[overflow-wrap:anywhere]">{acct.sub}</span>
            </span>
          </span>
          <span className="account-action w-full">
            {t("View profile")}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} className="ms-auto" />
          </span>
        </button>

        {isQuestionnaireComplete ? (
          <div className="flex items-center gap-2 px-5 pb-4 pt-2 text-xs font-bold text-white">
            <SettingsIllustration name="questionnaire-complete" size={34} />
            {t("BioPad questionnaire complete")}
            <span className="ms-auto grid size-7 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-200">
              <Icon name="checkCircle" size={18} />
            </span>
          </div>
        ) : (
          <div className="px-5 pb-5 pt-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <h3 className="m-0 text-sm font-bold text-white">
                {t("BioPad questionnaire")}
              </h3>
              <span className="text-xs font-semibold text-cyan-200">
                {started
                  ? (isFa ? `${format(remainingCount)} سؤال باقی مانده` : `${remainingCount} questions left`)
                  : (isFa ? `${format(total)} سؤال` : `${total} questions`)}
              </span>
            </div>
            {started && (
              <div
                role="progressbar"
                aria-label={t("Questionnaire progress")}
                aria-valuenow={percent}
                aria-valuetext={progressText}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20"
              >
                <div className="h-full rounded-full bg-cyan-300" style={{ width: `${percent}%` }} />
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className="m-0 text-xs leading-relaxed text-blue-100">
                {started
                  ? progressText
                  : (t("Get suggestions based on your goals"))}
              </p>
              <button
                type="button"
                onClick={() => openComprehensiveAnalysisSheet(firstIncompleteStep)}
                className="account-action mt-2 w-full"
              >
                {started ? (t("Continue questionnaire")) : (t("Start questionnaire"))}
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} className="ms-auto" />
              </button>
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

const PROMO_CARD_CLS =
  'card !border-0 !p-4 !mb-4 w-full text-start transition-opacity active:opacity-95 cursor-pointer select-none flex flex-col justify-between group focus-visible:outline-2 focus-visible:outline-offset-2'

const PROMO_FOOTER_CLS =
  'mt-3.5 pt-3 border-t border-black/[0.05] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5'

const PROMO_CHIP_CLS =
  'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-2)]/85 text-[var(--label-2)] text-[11px] font-medium shrink-0'

const PROMO_BTN_BASE_CLS =
  'flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl font-bold text-[12.5px] transition-all active:scale-[0.98] cursor-pointer group/btn focus-visible:outline-2 focus-visible:outline-offset-2'

export function SettingsAddonsCard({ S, open, lang }) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-tone="blue"
      onClick={e => {
        e.preventDefault()
        open('marketplace')
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open('marketplace')
        }
      }}
      className={PROMO_CARD_CLS}
    >
      <CardHeader
        title={lang === 'fa' ? 'افزودنی‌های ویژه‌ی بیوپاد' : 'BioPad Special Add-ons'}
        subtitle={lang === 'fa' ? 'ماژول‌های هوشمند، پایشگرها و رژیم' : 'Smart modules & health trackers'}
        showSubtitle
        tone="blue"
        showOpen={false}
        className="!mb-0"
        iconNode={<SettingsIllustration name="addons" />}
      />

      <div className={PROMO_FOOTER_CLS}>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 shrink-0">
            {lang === 'fa' ? `${toPersianDigits(activeAddonsCount(S))} فعال` : `${activeAddonsCount(S)} active`}
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="drop" style={{ fontSize: 11 }} className="text-sky-600 dark:text-sky-400" />
            <span>{lang === 'fa' ? 'آب' : 'Water'}</span>
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="coffee" style={{ fontSize: 11 }} className="text-amber-700 dark:text-amber-400" />
            <span>{lang === 'fa' ? 'کافئین' : 'Caffeine'}</span>
          </span>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              open('marketplace')
            }}
            className={`${PROMO_BTN_BASE_CLS} bg-sky-500/12 hover:bg-sky-500/18 text-sky-700 dark:text-sky-300`}
          >
            <span>{lang === 'fa' ? 'جزئیات مارکت' : 'Details & Market'}</span>
            <Icon
              name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
              style={{ fontSize: 12 }}
              className="transition-transform rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </div>
  )
}

export function SettingsDedicatedCoachCard({ profile, openDedicatedCoachSheet, lang }) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-tone="amber"
      onClick={e => {
        e.preventDefault()
        openDedicatedCoachSheet()
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openDedicatedCoachSheet()
        }
      }}
      className={PROMO_CARD_CLS}
    >
      <CardHeader
        title={lang === 'fa' ? 'استفاده از مربی اختصاصی' : 'Dedicated Coach Service'}
        subtitle={
          profile.dedicatedCoachName
            ? (lang === 'fa' ? 'پایش تمرین، تغذیه و آنالیز هفتگی' : 'Active coaching & weekly review')
            : (lang === 'fa' ? 'برنامه اختصاصی و نظارت مربی رسمی' : 'Custom plan & certified coaching')
        }
        showSubtitle
        tone="amber"
        showOpen={false}
        className="!mb-0"
        iconNode={<SettingsIllustration name="coach-service" />}
      />

      <div className={PROMO_FOOTER_CLS}>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 shrink-0">
            {profile.dedicatedCoachName
              ? (lang === 'fa' ? `مربی: ${profile.dedicatedCoachName}` : `Coach: ${profile.dedicatedCoachName}`)
              : (lang === 'fa' ? 'رسمی فدراسیون' : 'Certified')}
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-amber-700 dark:text-amber-400" />
            <span>{lang === 'fa' ? 'برنامه تمرینی' : 'Workout'}</span>
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="flame" style={{ fontSize: 11 }} className="text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'fa' ? 'رژیم غذایی' : 'Diet'}</span>
          </span>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              openDedicatedCoachSheet()
            }}
            className={`${PROMO_BTN_BASE_CLS} bg-amber-500/12 hover:bg-amber-500/18 text-amber-800 dark:text-amber-300`}
          >
            <span>
              {profile.dedicatedCoachName
                ? (lang === 'fa' ? 'مشاهده و تغییر مربی' : 'View / Change')
                : (lang === 'fa' ? 'درخواست مربی اختصاصی' : 'Request Coach')}
            </span>
            <Icon
              name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
              style={{ fontSize: 12 }}
              className="transition-transform rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </div>
  )
}

export function SettingsTraineesCard({ canSeeCoachCard, ghostCoach, user, profile, open, lang }) {
  if (!canSeeCoachCard) return null
  const tone = ghostCoach ? 'purple' : 'emerald'

  return (
    <div
      role="button"
      tabIndex={0}
      data-tone={tone}
      onClick={e => {
        e.preventDefault()
        open('trainees')
      }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open('trainees')
        }
      }}
      className={PROMO_CARD_CLS}
    >
      <CardHeader
        title={
          ghostCoach
            ? (lang === 'fa' ? `پنل مربیگری (${ghostCoach.name})` : `Coach Portal (${ghostCoach.name})`)
            : (lang === 'fa' ? 'پنل مربی و مدیریت شاگردان' : 'Coach & Trainee Portal')
        }
        subtitle={
          ghostCoach
            ? (lang === 'fa' ? `نمای مربی: ${ghostCoach.name}` : `Viewing as ${ghostCoach.name}`)
            : (lang === 'fa' ? 'مدیریت سانس‌ها، شاگردان و برنامه‌ها' : 'Classes, trainees & workout plans')
        }
        showSubtitle
        tone={tone}
        showOpen={false}
        className="!mb-0"
        iconNode={<SettingsIllustration name="trainee-portal" />}
      />

      <div className={PROMO_FOOTER_CLS}>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {ghostCoach ? (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300 shrink-0">
              {lang === 'fa' ? 'حالت گوست فعال' : 'Ghost Mode'}
            </span>
          ) : (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shrink-0">
              {lang === 'fa'
                ? (user?.admin ? 'دسترسی ادمین' : `${toPersianDigits(profile.coachActiveTrainees || 12)} شاگرد فعال`)
                : (user?.admin ? 'Admin Access' : '12 active trainees')}
            </span>
          )}
          <span className={PROMO_CHIP_CLS}>
            <Icon name="personCircle" style={{ fontSize: 11 }} className="text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'fa' ? 'شاگردان' : 'Trainees'}</span>
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="calendar" style={{ fontSize: 11 }} className="text-sky-600 dark:text-sky-400" />
            <span>{lang === 'fa' ? 'سانس‌ها' : 'Classes'}</span>
          </span>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              open('trainees')
            }}
            className={`${PROMO_BTN_BASE_CLS} ${
              ghostCoach
                ? 'bg-purple-500/12 hover:bg-purple-500/18 text-purple-700 dark:text-purple-300'
                : 'bg-emerald-500/12 hover:bg-emerald-500/18 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            <span>
              {ghostCoach
                ? (lang === 'fa' ? 'مشاهده پنل گوست' : 'Enter Ghost Hub')
                : (lang === 'fa' ? 'ورود به پنل مربی' : 'Coach Hub')}
            </span>
            <Icon
              name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
              style={{ fontSize: 12 }}
              className="transition-transform rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </div>
  )
}

export function SettingsSubscriptionCard({ S, open, lang }) {
  const sub = effectiveSubscription(S?.subscription)
  const currentTiers = getActivePlanTiers(S)
  const tier = currentTiers[sub.tier] || currentTiers.plus || PLAN_TIERS.plus
  const daysLeft = sub.daysLeft ?? (sub.tier === 'basic' ? 0 : (sub.isTrial ? 10 : 0))
  const isBasic = sub.tier === 'basic'
  const tone = sub.tier === 'premium' ? 'amber' : sub.tier === 'plus' ? 'blue' : 'slate'

  return (
    <div
      role="button"
      tabIndex={0}
      data-tone={tone}
      onClick={() => open('subscription')}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('subscription') } }}
      className={PROMO_CARD_CLS}
      style={{
        '--card-glow-1': `color-mix(in srgb, ${tier.color} 26%, transparent)`,
        '--card-glow-2': `color-mix(in srgb, ${tier.color} 8%, transparent)`,
        '--card-glow-1-dark': `color-mix(in srgb, ${tier.color} 20%, transparent)`,
        '--card-glow-2-dark': `color-mix(in srgb, ${tier.color} 6%, transparent)`,
      }}
    >
      <CardHeader
        title={lang === 'fa' ? `اشتراک بیوپاد · ${tier.titleFa}` : `BioPad ${tier.titleEn}`}
        subtitle={lang === 'fa' ? tier.taglineFa : tier.taglineEn}
        showSubtitle
        tone={tone}
        showOpen={false}
        className="!mb-0"
        iconNode={
          <SubscriptionGem
            tier={sub.tier}
            color={tier.color}
            size={32}
            interactive={false}
            autoRotate={true}
          />
        }
      />

      <div className={PROMO_FOOTER_CLS}>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0"
            style={{
              background: `${tier.color}16`,
              color: tier.color,
            }}
          >
            {isBasic
              ? (lang === 'fa' ? 'پلن پایه' : 'Basic')
              : (lang === 'fa' ? `${toPersianDigits(daysLeft)} روز مانده` : `${daysLeft}d left`)}
          </span>
          {sub.isTrial ? (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 shrink-0">
              {lang === 'fa' ? 'هدیه' : 'Gift'}
            </span>
          ) : (
            <span className={PROMO_CHIP_CLS}>
              <Icon name="sparkles" style={{ fontSize: 11, color: tier.color }} />
              <span>{sub.tier === 'premium' ? (lang === 'fa' ? 'پریمیوم' : 'Premium') : sub.tier === 'plus' ? (lang === 'fa' ? 'پلاس' : 'Plus') : (lang === 'fa' ? 'ارتقا به پلاس' : 'Upgrade')}</span>
            </span>
          )}
          <span className={PROMO_CHIP_CLS}>
            <Icon name="checkCircle" style={{ fontSize: 11 }} />
            <span>{sub.autoRenew ? (lang === 'fa' ? 'تمدید خودکار' : 'Auto-renew') : (lang === 'fa' ? 'تمدید دستی' : 'Manual')}</span>
          </span>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              open('subscription')
            }}
            className={`${PROMO_BTN_BASE_CLS} ${isBasic ? 'text-white hover:opacity-90' : 'hover:opacity-85'}`}
            style={
              isBasic
                ? { background: tier.color }
                : { background: `${tier.color}18`, color: tier.color }
            }
          >
            <span>{lang === 'fa' ? (isBasic ? 'خرید اشتراک' : 'مدیریت اشتراک') : (isBasic ? 'Upgrade' : 'Manage')}</span>
            <Icon
              name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
              style={{ fontSize: 12 }}
              className="transition-transform rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </div>
  )
}

export function SettingsReferralCard({ open, lang }) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-tone="peach"
      onClick={() => open('referral')}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('referral') } }}
      className={PROMO_CARD_CLS}
    >
      <CardHeader
        title={lang === 'fa' ? 'دعوت از دوستان و دریافت پاداش' : 'Refer Friends & Earn Rewards'}
        subtitle={lang === 'fa' ? '۲۰٪ تخفیف برای دوستان و توکن هدیه برای شما' : '20% off for friends + reward tokens'}
        showSubtitle
        tone="peach"
        showOpen={false}
        className="!mb-0"
        iconNode={<SettingsIllustration name="referral" />}
      />

      <div className={PROMO_FOOTER_CLS}>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 shrink-0">
            {lang === 'fa' ? '۲۰٪ تخفیف' : '20% OFF'}
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="star" size={12} className="text-amber-500" />
            <span>{lang === 'fa' ? '۱ دعوت = ۱ توکن' : '1 Invite = 1 Token'}</span>
          </span>
          <span className={PROMO_CHIP_CLS}>
            <Icon name="sparkles" size={12} className="text-orange-500" />
            <span>{lang === 'fa' ? 'اشتراک رایگان' : 'Free Pass'}</span>
          </span>
        </div>

        <div className="w-full sm:w-auto flex items-center justify-end">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              open('referral')
            }}
            className={`${PROMO_BTN_BASE_CLS} bg-amber-500/12 hover:bg-amber-500/18 text-amber-800 dark:text-amber-300`}
          >
            <span>{lang === 'fa' ? 'مشاهده و کپی لینک' : 'View & Share'}</span>
            <Icon
              name={lang === 'fa' ? 'chevronLeft' : 'chevronRight'}
              style={{ fontSize: 12 }}
              className="transition-transform rtl:group-hover/btn:-translate-x-0.5 ltr:group-hover/btn:translate-x-0.5"
            />
          </button>
        </div>
      </div>
    </div>
  )
}
