import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { CardIcon, Icon, PageHeader } from '@shared/ui'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { isAddonActive } from '@domains/addons/index.js'
import { MenstrualCycleCard, calculateCyclePhase } from '@domains/health/index.js'
import { fastingEnabled } from '@domains/nutrition/lib/fasting/fasting.js'
import {
  CaffeineTodayCard,
  CalorieTodayCard,
  DietRegimenTodayCard,
  FastingTodayCard,
  Glp1TodayCard,
  WaterTrackerCard,
} from '@domains/today/index.js'
import NutritionCareHero from './care/NutritionCareHero.jsx'
import ProteinCareCard from './care/ProteinCareCard.jsx'
import TemptationsCareCard from './care/TemptationsCareCard.jsx'
import NutritionAnalyticsCareCard from './care/NutritionAnalyticsCareCard.jsx'
import InactiveAddonsAccordion from './care/InactiveAddonsAccordion.jsx'
import RecipesShortcutCard from './care/RecipesShortcutCard.jsx'

import CareArt from './care/CareArt.jsx'
import './care/care-cards.css'

const CARE_ADDON_GROUPS = {
  nutrition: ['calorie_counter', 'protein_nutrition', 'diet_regimen', 'nutrition_analytics'],
  care: ['water_hydration', 'caffeine_window', 'fasting_protocol', 'glp1_companion'],
}

function SectionHeading({ title, description, icon, tone = 'mint' }) {
  return (
    <div className="mb-3 mt-5 flex items-center gap-2.5 px-0.5">
      <CardIcon name={icon} tone={tone} size="sm" className="shrink-0 shadow-2xs" />
      <div className="min-w-0">
        <h2 className="m-0 truncate text-lg font-extrabold leading-tight tracking-tight text-[var(--label)] sm:text-xl">
          {title}
        </h2>
        <p className="m-0 mt-0.5 text-xs leading-5 text-[var(--label-2)]">{description}</p>
      </div>
    </div>
  )
}

export default function NutritionCareView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const [showInfo, setShowInfo] = useState(false)
  const closeInfo = useCallback(() => setShowInfo(false), [])
  const infoTitle = isFa ? 'راهنمای تغذیه و خودمراقبتی' : 'Nutrition & self-care guide'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const today = todayISO()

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

  const isCareAddonActive = addonId => {
    if (addonId === 'fasting_protocol') return isFastingOn
    return isAddonActive(S, addonId)
  }

  const hasActiveCareSection =
    isAddonActive(S, 'water_hydration') ||
    isAddonActive(S, 'caffeine_window') ||
    (!presenterMode && isFastingOn) ||
    isAddonActive(S, 'glp1_companion') ||
    (showWomensSection && isAddonActive(S, 'health_menstrual_cycle'))

  const inactiveAddonIds = useMemo(() => {
    const candidates = [
      ...CARE_ADDON_GROUPS.nutrition,
      ...CARE_ADDON_GROUPS.care.filter(id => !(presenterMode && id === 'fasting_protocol')),
      ...(showWomensSection ? ['health_menstrual_cycle'] : []),
    ]
    return candidates.filter(id => (id === 'fasting_protocol' ? !isFastingOn : !isAddonActive(S, id)))
  }, [presenterMode, showWomensSection, S, isFastingOn])

  return (
    <div className="narrow pb-28 nutrition-care relative isolate min-h-screen">
      <PageHeader
        title={isFa ? 'تغذیه و خودمراقبتی' : 'Nutrition & Self-Care'}
        subtitle={isFa ? 'سوخت‌وساز و ریکاوری' : 'Metabolism & self-care'}
        icon="utensils"
        iconColor="emerald"
        iconSize="lg"
        heroImage="hero-nutrition-care.webp"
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
              onClick={() => setShowInfo(true)}
              aria-haspopup="dialog"
              aria-label={infoTitle}
              title={infoTitle}
            >
              <Icon name="info" />
            </button>
          </div>
        }
      />

      <NutritionCareHero
        S={S}
        user={user}
        today={today}
        isFa={isFa}
      />

      <section aria-label={isFa ? 'تغذیه، کالری و رژیم' : 'Nutrition, Calories & Diet'}>
        <SectionHeading
          title={isFa ? 'تغذیه، کالری و رژیم' : 'Nutrition, Calories & Diet'}
          description={isFa ? 'ثبت خوراک، پیگیری کالری و تنظیم برنامه غذایی' : 'Log meals, track calories, and manage your diet plan'}
          icon="apple"
          tone="mint"
        />
        {isCareAddonActive('calorie_counter') && <CalorieTodayCard S={S} todayISO={today} />}
        {isCareAddonActive('protein_nutrition') && <ProteinCareCard S={S} todayISO={today} isFa={isFa} />}
        {isCareAddonActive('diet_regimen') && <DietRegimenTodayCard visual={<CareArt kind="meal" />} S={S} todayISO={today} />}
        {isCareAddonActive('nutrition_analytics') && <NutritionAnalyticsCareCard today={today} S={S} isFa={isFa} />}
        <TemptationsCareCard S={S} todayISO={today} isFa={isFa} />
        <RecipesShortcutCard isFa={isFa} />
      </section>

      {hasActiveCareSection && (
        <section aria-label={isFa ? 'آب، کافئین و ناشتایی' : 'Hydration, Caffeine & Fasting'}>
          <SectionHeading
            title={isFa ? 'آب، کافئین و ناشتایی' : 'Hydration, Caffeine & Fasting'}
            description={isFa ? 'مدیریت آب روزانه، زمان مصرف کافئین و بازه ناشتایی' : 'Track daily water, caffeine timing, and fasting windows'}
            icon="drop"
            tone="cyan"
          />
          {isCareAddonActive('water_hydration') && <WaterTrackerCard care S={S} today={today} />}
          {isCareAddonActive('caffeine_window') && <CaffeineTodayCard care S={S} today={today} />}
          {!presenterMode && isFastingOn && <FastingTodayCard care />}
          {isCareAddonActive('glp1_companion') && <Glp1TodayCard S={S} todayISO={today} />}
          {showWomensSection && isCareAddonActive('health_menstrual_cycle') && (
            <MenstrualCycleCard
              currentDay={cycleData.day}
              cycleLength={cycleData.cycleLength}
              phase={cycleData.phase}
              hasData={true}
              onClick={() => nav('/womens')}
            />
          )}
        </section>
      )}

      <InactiveAddonsAccordion addonIds={inactiveAddonIds} isFa={isFa} />

      <PageInfoDialog
        isOpen={showInfo}
        onClose={closeInfo}
        isFa={isFa}
        title={infoTitle}
        icon="utensils"
        tone="emerald"
        pillars={[
          {
            icon: 'apple',
            title: isFa ? 'تغذیه و برنامهٔ غذایی' : 'Nutrition & meal plan',
            desc: isFa
              ? 'کالری و پروتئین روزانه را ثبت و پیگیری کنید و برنامهٔ غذایی‌تان را ببینید.'
              : 'Log and track daily calories and protein, and view your meal plan.',
          },
          {
            icon: 'drop',
            tone: 'cyan',
            title: isFa ? 'آب، کافئین و روزه‌داری' : 'Hydration, caffeine & fasting',
            desc: isFa
              ? 'مصرف آب و کافئین را ثبت کنید و برنامهٔ روزه‌داری‌تان را ببینید.'
              : 'Log water and caffeine intake, and view your fasting plan.',
          },
          {
            icon: 'grid',
            tone: 'slate',
            title: isFa ? 'افزودنی‌ها' : 'Add-ons',
            desc: isFa
              ? 'کارت‌ها بر اساس افزودنی‌های فعال شما نمایش داده می‌شوند. ابزارهای دیگر را پایین صفحه پیدا کنید.'
              : 'Your active add-ons determine which cards appear. Find other tools at the bottom of the page.',
          },
        ]}
      />
    </div>
  )
}
