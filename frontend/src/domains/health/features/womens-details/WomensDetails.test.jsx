// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import CyclePhaseDetailCard from './CyclePhaseDetailCard.jsx'
import CyclePeriodFlowCard from './CyclePeriodFlowCard.jsx'
import CycleFertileWindowCard from './CycleFertileWindowCard.jsx'
import CycleTrainingLoadCard from './CycleTrainingLoadCard.jsx'
import CycleModeSelectorCard from './CycleModeSelectorCard.jsx'
import CycleSymptomQuickLogCard from './CycleSymptomQuickLogCard.jsx'
import CycleDialCenterReadout from './CycleDialCenterReadout.jsx'
import CycleDialHeader from './CycleDialHeader.jsx'
import CycleDialRingCard from './CycleDialRingCard.jsx'
import WomensShareModal from './WomensShareModal.jsx'
import CycleCalendarCard from './CycleCalendarCard.jsx'
import ConceptionPlanCard from './ConceptionPlanCard.jsx'
import ProtectionStatusCard from './ProtectionStatusCard.jsx'
import LutealPrepCard from './LutealPrepCard.jsx'
import PmsIntensityCard from './PmsIntensityCard.jsx'
import OvulationConfirmationCard from './OvulationConfirmationCard.jsx'
import CycleProtocolCard from './CycleProtocolCard.jsx'
import CycleReadinessCard from './CycleReadinessCard.jsx'
import CyclePredictionsCard from './CyclePredictionsCard.jsx'
import CycleAdviceCard from './CycleAdviceCard.jsx'
import CycleCareCompanionCard from './CycleCareCompanionCard.jsx'
import CycleSharingCard from './CycleSharingCard.jsx'
import CycleLogCard from './CycleLogCard.jsx'
import CycleModulesConfigModal from './CycleModulesConfigModal.jsx'
import PregnancyDetailedCards from './PregnancyDetailedCards.jsx'
import PregnancyDetailsCard from './PregnancyDetailsCard.jsx'
import PregnancyTrackerCard from './PregnancyTrackerCard.jsx'
import CyclePreviewDialog from './CyclePreviewDialog.jsx'
import { CYCLE_PHASES, DEFAULT_WOMENS_MODULES } from '../../lib/womens/womens-model.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('WomensDetails modular cards', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders CyclePhaseDetailCard with day, phase, and training strategy', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <CyclePhaseDetailCard day={14} cycleLength={28} isToday={true} />
        </MemoryRouter>
      )
    })
    const text = host.textContent
    expect(text).toContain('روز ۱۴')
    expect(text).toContain('تخمک‌گذاری')
    expect(text).toContain('۵۰٪')
    expect(text).toContain('ثبت رکورد جدید')
  })

  it('renders CyclePeriodFlowCard with active bleeding and flow options', () => {
    act(() => {
      root.render(
        <CyclePeriodFlowCard day={2} periodLength={5} currentFlow="medium" />
      )
    })
    const text = host.textContent
    expect(text).toContain('روزهای پریود')
    expect(text).toContain('متوسط')
    expect(text).toContain('زیاد')
  })

  it('renders CycleFertileWindowCard with peak ovulation window', () => {
    act(() => {
      root.render(
        <CycleFertileWindowCard day={14} cycleLength={28} mode="conceive" />
      )
    })
    const text = host.textContent
    expect(text).toContain('پنجره‌ی باروری')
  })

  it('renders CycleTrainingLoadCard with load ceilings', () => {
    act(() => {
      root.render(
        <CycleTrainingLoadCard day={8} cycleLength={28} />
      )
    })
    const text = host.textContent
    expect(text).toContain('سقف فشار امروز')
  })

  it('renders CycleModeSelectorCard and handles selection', () => {
    const onModeChange = vi.fn()
    act(() => {
      root.render(
        <CycleModeSelectorCard mode="track" onModeChange={onModeChange} />
      )
    })
    const text = host.textContent
    expect(text).toContain('پایش چرخه')
    expect(text).toContain('اقدام به بارداری')
    expect(text).toContain('پیشگیری')
    expect(text).toContain('بارداری')
  })

  it('renders CycleSymptomQuickLogCard with symptom chips', () => {
    const onToggle = vi.fn()
    act(() => {
      root.render(
        <CycleSymptomQuickLogCard
          selectedSymptoms={['cramps']}
          onToggleSymptom={onToggle}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('امروزت چطور بود؟')
    expect(text).toContain('گرفتگی')
    expect(text).toContain('ثبت کامل')
  })

  it('renders CycleDialCenterReadout with day and phase', () => {
    act(() => {
      root.render(
        <CycleDialCenterReadout
          selectedDay={14}
          cycleLength={28}
          selectedPhase={CYCLE_PHASES.ovulation}
          daysToPeriod={14}
          isTodaySelected={true}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('۱۴')
    expect(text).toContain('پنجره تخمک‌گذاری')
  })

  it('renders CycleDialHeader with step controls', () => {
    const onSelectDay = vi.fn()
    act(() => {
      root.render(
        <CycleDialHeader
          selectedDay={14}
          cycleLength={28}
          onSelectDay={onSelectDay}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('چرخه فیزیولوژیک من')
    expect(text).toContain('۲۸ روزه')
    const buttons = host.querySelectorAll('button')
    act(() => {
      buttons[0].click()
    })
    expect(onSelectDay).toHaveBeenCalledWith(13)
  })

  it('renders CycleDialRingCard with dial and actions', () => {
    const onSelectDay = vi.fn()
    const onStartPeriod = vi.fn()
    act(() => {
      root.render(
        <CycleDialRingCard
          today={14}
          selectedDay={12}
          cycleLength={28}
          periodLength={5}
          onSelectDay={onSelectDay}
          onStartPeriod={onStartPeriod}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('چرخه‌ی من')
    expect(text).toContain('بازگشت به امروز')
    expect(text).toContain('امروز پریود شدم')
  })

  it('renders CycleCalendarCard with 28-day grid', () => {
    const onSelectDay = vi.fn()
    act(() => {
      root.render(
        <CycleCalendarCard
          day={14}
          selectedDay={14}
          cycleLength={28}
          loggedDays={[2, 14]}
          onSelectDay={onSelectDay}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('تقویم چرخه')
    expect(text).toContain('۲۸ روز')
  })

  it('renders ConceptionPlanCard with attempt tracker', () => {
    const onToggle = vi.fn()
    act(() => {
      root.render(
        <ConceptionPlanCard
          day={14}
          cycleLength={28}
          attemptDays={[12, 14]}
          onToggleAttempt={onToggle}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('برنامه اقدام به بارداری')
    expect(text).toContain('پنجره ۶ روزه شانس باروری')
  })

  it('renders ProtectionStatusCard with method selector', () => {
    act(() => {
      root.render(
        <ProtectionStatusCard
          day={14}
          cycleLength={28}
          selectedMethod="condom"
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('وضعیت پیشگیری از بارداری')
    expect(text).toContain('کاندوم')
  })

  it('renders LutealPrepCard and PmsIntensityCard', () => {
    act(() => {
      root.render(
        <>
          <LutealPrepCard day={22} cycleLength={28} />
          <PmsIntensityCard day={25} intensity={2} />
        </>
      )
    })
    const text = host.textContent
    expect(text).toContain('آماده‌شدن برای پریود')
    expect(text).toContain('شدت علائم امروز')
  })

  it('renders OvulationConfirmationCard, CycleProtocolCard, and CycleReadinessCard', () => {
    act(() => {
      root.render(
        <>
          <OvulationConfirmationCard day={14} isConfirmed={true} />
          <CycleProtocolCard day={14} cycleLength={28} />
          <CycleReadinessCard day={14} cycleLength={28} />
        </>
      )
    })
    const text = host.textContent
    expect(text).toContain('تأییدیه تخمک‌گذاری')
    expect(text).toContain('دستور امروز')
    expect(text).toContain('آمادگی امروز برای تمرین')
  })

  it('renders CyclePredictionsCard, CycleAdviceCard, and CycleCareCompanionCard', () => {
    act(() => {
      root.render(
        <>
          <CyclePredictionsCard day={14} />
          <CycleAdviceCard day={14} cycleLength={28} />
          <CycleCareCompanionCard />
        </>
      )
    })
    const text = host.textContent
    expect(text).toContain('روزهای پیش رو')
    expect(text).toContain('بایدها و نبایدها')
    expect(text).toContain('همراه این روزها')
  })

  it('renders CycleSharingCard and CycleLogCard', () => {
    act(() => {
      root.render(
        <>
          <CycleSharingCard />
          <CycleLogCard logs={[{ id: '1', day: 14, dateStr: '۱۴ آبان', bleeding: 'medium', symptoms: ['cramps'], notes: 'test' }]} />
        </>
      )
    })
    const text = host.textContent
    expect(text).toContain('همراهی')
    expect(text).toContain('تاریخچه خوداظهاری‌ها')
  })

  it('renders CycleModulesConfigModal when open', () => {
    const modulesConfig = Object.fromEntries(
      Object.entries(DEFAULT_WOMENS_MODULES).map(([k, v]) => [k, v.defaultOn])
    )
    act(() => {
      root.render(
        <CycleModulesConfigModal
          isOpen={true}
          modulesConfig={modulesConfig}
        />
      )
    })
    const text = host.textContent
    expect(text).toContain('شخصی‌سازی ماژول‌های صفحه بانوان')
    expect(text).toContain('ماژول‌های کلیدی')
    expect(text).toContain('ثبت و پیگیری')
  })

  it('renders PregnancyDetailedCards with development brief', () => {
    act(() => {
      root.render(
        <PregnancyDetailedCards week={14} trimester={2} />
      )
    })
    const text = host.textContent
    expect(text).toContain('خوب است بدانی — هفته‌ی ۱۴')
    expect(text).toContain('دمای پوست در بارداری')
  })

  it('renders PregnancyTrackerCard and PregnancyDetailsCard', () => {
    act(() => {
      root.render(
        <>
          <PregnancyTrackerCard week={22} day={4} />
          <PregnancyDetailsCard week={22} dueDate="۲۲ مرداد ۱۴۰۵" selectedTags={['بیماری یا سرماخوردگی']} />
        </>
      )
    })
    const text = host.textContent
    expect(text).toContain('دوران بارداری')
    expect(text).toContain('هفته‌ی ۲۲')
    expect(text).toContain('و ۴ روز')
    expect(text).toContain('جزئیات بارداری')
    expect(text).toContain('۲۲ مرداد ۱۴۰۵')
    expect(text).toContain('بیماری یا سرماخوردگی')
  })

  it('renders CyclePreviewDialog arrival notice when open', () => {
    const onClose = vi.fn()
    act(() => {
      root.render(
        <CyclePreviewDialog isOpen={true} onClose={onClose} />
      )
    })
    const text = host.textContent
    expect(text).toContain('سلامت و چرخه فیزیولوژیک بانوان')
    expect(text).toContain('نسخه پیش‌نمایش')
    expect(text).toContain('مشاهده نسخه آزمایشی بانوان')
    const btn = host.querySelector('button')
    act(() => {
      btn.click()
    })
    expect(onClose).toHaveBeenCalled()
  })
})
