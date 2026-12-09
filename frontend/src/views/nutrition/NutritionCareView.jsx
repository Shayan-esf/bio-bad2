import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Icon, PageHeader } from '@shared/ui'
import { activateAddon, isAddonActive } from '@domains/addons/index.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import { MenstrualCycleCard, calculateCyclePhase } from '@domains/health/index.js'
import { fastingEnabled } from '@domains/nutrition/lib/fasting/fasting.js'
import {
  CaffeineTodayCard,
  CalorieTodayCard,
  DailyNoteCard,
  DietRegimenTodayCard,
  FastingTodayCard,
  Glp1TodayCard,
  SleepTodayCard,
  TodaySolarSection,
  WaterTrackerCard,
} from '@domains/today/index.js'
import NutritionCareHero from './care/NutritionCareHero.jsx'
import ProteinCareCard from './care/ProteinCareCard.jsx'
import TemptationsCareCard from './care/TemptationsCareCard.jsx'
import NutritionAnalyticsCareCard from './care/NutritionAnalyticsCareCard.jsx'
import CareAddonPromptCard from './care/CareAddonPromptCard.jsx'

const CARE_ADDON_KEYS = [
  'calorie_counter',
  'protein_nutrition',
  'diet_regimen',
  'nutrition_analytics',
  'fasting_protocol',
  'water_hydration',
  'caffeine_window',
  'sleep_recovery',
  'daily_journal',
  'glp1_companion',
  'solar_lotion',
]

function SectionHeading({ title, subtitle, icon }) {
  return (
    <div className="mb-2.5 mt-5 flex items-center justify-between gap-2 px-1">
      <div className="flex min-w-0 items-center gap-2">
        <Icon name={icon} size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
        <h2 className="m-0 truncate text-sm font-black text-[var(--label)]">{title}</h2>
      </div>
      {subtitle && (
        <span className="shrink-0 text-[11px] font-semibold text-[var(--label-3)]">{subtitle}</span>
      )}
    </div>
  )
}

export default function NutritionCareView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const presenterMode = useStore(s => s.presenterMode)
  const today = todayISO()
  const [activeFilter, setActiveFilter] = useState('all')

  const subscription = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const isFastingOn = useMemo(() => fastingEnabled(S, user), [S, user])

  const userGender = String(S?.profile?.gender || user?.gender || S?.gender || '').toLowerCase().trim()
  const isFemale = ['female', 'woman', 'زن', 'خانم', 'خانوم', 'بانو'].includes(userGender)
  const isMale = ['male', 'man', 'مرد', 'اقا', 'آقا'].includes(userGender)
  const showWomensSection = !isMale && isFemale

  const cycleData = useMemo(() => {
    try {
      const raw = localStorage.getItem('womens_health_state')
      if (raw) {
        const parsed = JSON.parse(raw)
        const day = Number(parsed.day) || 14
        const cycleLength = Number(parsed.cycleLength) || 28
        return { day, cycleLength, phase: calculateCyclePhase(day, cycleLength).key || 'ovulation' }
      }
    } catch { /* ignore */ }
    return { day: 14, cycleLength: 28, phase: 'ovulation' }
  }, [])

  const activeCount = useMemo(() => {
    return CARE_ADDON_KEYS.filter(key => {
      if (key === 'fasting_protocol') return isFastingOn
      return isAddonActive(S, key)
    }).length
  }, [S, isFastingOn])

  const handleActivateAddon = addonId => {
    activateAddon(update, addonId, toast, isFa)
  }

  const renderAddonOrPrompt = (addonId, activeNode, fallbackRoute) => {
    const active = addonId === 'fasting_protocol' ? isFastingOn : isAddonActive(S, addonId)
    if (active) return activeNode
    return (
      <CareAddonPromptCard
        addonId={addonId}
        S={S}
        subscription={subscription}
        isFa={isFa}
        onActivate={handleActivateAddon}
        fallbackRoute={fallbackRoute}
      />
    )
  }

  const showNutrition = activeFilter === 'all' || activeFilter === 'nutrition'
  const showHydration = activeFilter === 'all' || activeFilter === 'hydration'
  const showRecovery = activeFilter === 'all' || activeFilter === 'recovery'

  return (
    <div className="narrow pb-28">
      <PageHeader
        title={isFa ? 'تغذیه و خودمراقبتی' : 'Nutrition & Self-Care'}
        subtitle={isFa ? 'مدیریت یکپارچه سوخت‌وساز، هیدراتاسیون، ناشتایی و ریکاوری' : 'Metabolism, hydration, fasting, sleep & self-care'}
        icon="utensils"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        actions={
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/nutrition-analytics')}
              aria-label={isFa ? 'تحلیل تغذیه و TDEE' : 'Nutrition analytics'}
              title={isFa ? 'تحلیل تغذیه و TDEE' : 'Nutrition analytics'}
            >
              <Icon name="chart" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/addons')}
              aria-label={isFa ? 'فروشگاه افزودنی‌ها' : 'Add-ons marketplace'}
              title={isFa ? 'مدیریت افزودنی‌ها' : 'Manage add-ons'}
            >
              <Icon name="grid" />
            </button>
          </div>
        }
      />

      <NutritionCareHero
        S={S}
        user={user}
        today={today}
        isFa={isFa}
        activeCount={activeCount}
        totalCount={CARE_ADDON_KEYS.length}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {showNutrition && (
        <section aria-label={isFa ? 'تغذیه، کالری و رژیم' : 'Nutrition, Calories & Diet'}>
          <SectionHeading
            title={isFa ? 'تغذیه، کالری و رژیم' : 'Nutrition, Calories & Diet'}
            subtitle={isFa ? 'سوخت‌وساز و درشت‌مغذی‌ها' : 'Fuel & macros'}
            icon="apple"
          />
          {renderAddonOrPrompt('calorie_counter', <CalorieTodayCard S={S} todayISO={today} />, '/calories')}
          {renderAddonOrPrompt('protein_nutrition', <ProteinCareCard S={S} todayISO={today} isFa={isFa} />, '/nutrition')}
          {renderAddonOrPrompt('diet_regimen', <DietRegimenTodayCard S={S} todayISO={today} />, '/diet-plan')}
          <TemptationsCareCard S={S} todayISO={today} isFa={isFa} />
          {renderAddonOrPrompt('nutrition_analytics', <NutritionAnalyticsCareCard S={S} isFa={isFa} />, '/nutrition-analytics')}
        </section>
      )}

      {showHydration && (
        <section aria-label={isFa ? 'ناشتایی، آب و کافئین' : 'Fasting, Hydration & Caffeine'}>
          <SectionHeading
            title={isFa ? 'ناشتایی، آب و کافئین' : 'Fasting, Hydration & Caffeine'}
            subtitle={isFa ? 'تایمر و هیدراتاسیون' : 'Timing & fluids'}
            icon="drop"
          />
          {!presenterMode && renderAddonOrPrompt('fasting_protocol', <FastingTodayCard />, '/fasting')}
          {renderAddonOrPrompt('water_hydration', <WaterTrackerCard S={S} today={today} />, '/hydration')}
          {renderAddonOrPrompt('caffeine_window', <CaffeineTodayCard S={S} today={today} />, '/caffeine')}
        </section>
      )}

      {showRecovery && (
        <section aria-label={isFa ? 'خواب، ذهن و خودمراقبتی تخصصی' : 'Sleep, Mind & Specialized Care'}>
          <SectionHeading
            title={isFa ? 'خواب، ذهن و خودمراقبتی تخصصی' : 'Sleep, Mind & Specialized Care'}
            subtitle={isFa ? 'بازیابی و مراقبت فردی' : 'Recovery & care'}
            icon="moon"
          />
          {renderAddonOrPrompt('sleep_recovery', <SleepTodayCard S={S} today={today} />, '/sleep')}
          {renderAddonOrPrompt('daily_journal', <DailyNoteCard S={S} todayISO={today} />, '/daily-note')}
          {renderAddonOrPrompt('glp1_companion', <Glp1TodayCard S={S} todayISO={today} />, '/glp1')}
          {!presenterMode && renderAddonOrPrompt('solar_lotion', <TodaySolarSection />, '/solar')}
          {showWomensSection && (
            isAddonActive(S, 'health_menstrual_cycle') ? (
              <MenstrualCycleCard
                currentDay={cycleData.day}
                cycleLength={cycleData.cycleLength}
                phase={cycleData.phase}
                hasData={true}
                onClick={() => nav('/womens')}
              />
            ) : (
              <CareAddonPromptCard
                addonId="health_menstrual_cycle"
                S={S}
                subscription={subscription}
                isFa={isFa}
                onActivate={handleActivateAddon}
                fallbackRoute="/womens"
              />
            )
          )}
        </section>
      )}

      {/* Tools & Add-ons Footer */}
      <section className="card mt-4 rounded-2xl p-4" dir={isFa ? 'rtl' : 'ltr'}>
        <h2 className="m-0 mb-3 text-xs font-extrabold text-[var(--label-2)]">
          {isFa ? 'ابزارهای تکمیلی و مدیریت افزودنی‌ها' : 'Additional Tools & Add-ons'}
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/tools"
            className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] no-underline hover:bg-emerald-500/10"
          >
            <span>{isFa ? 'محاسبه‌گرهای سلامت' : 'Health Calculators'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} className="shrink-0 text-[var(--label-2)]" />
          </Link>
          <Link
            to="/addons"
            className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] no-underline hover:bg-emerald-500/10"
          >
            <span>
              {isFa
                ? `فروشگاه افزودنی‌ها (${toPersianDigits(activeCount)})`
                : `Add-ons (${activeCount})`}
            </span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} className="shrink-0 text-[var(--label-2)]" />
          </Link>
        </div>
      </section>
    </div>
  )
}
