import { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import Icon from '@shared/ui/Icon.jsx'

import { THEME_PALETTES } from './plan-export/constants.js'
import {
  DENSITY_CONFIG,
  normalizeSupplements,
  normalizeRoutines,
  computeWeeklyEnergySummary,
  computeMuscleVolumeSummary,
  normalizeWeeklyDays,
  buildPlanShareText,
} from './plan-export/helpers.js'
import { renderConfigPanel } from './plan-export/config-panel.jsx'
import { renderControlBar } from './plan-export/control-bar.jsx'
import { renderLetterhead, renderDemographics } from './plan-export/letterhead.jsx'
import { renderNutrition, renderSupplements } from './plan-export/nutrition.jsx'
import { renderSignature, renderFooter } from './plan-export/signature.jsx'
import { renderWorkouts } from './plan-export/workouts.jsx'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'

import './plan-export/preview.css'

export default function PlanExportModal({
  isOpen,
  onClose,
  mode = 'coach', // 'coach' | 'athlete'
  selectedTrainee = null,
  athlete = null,
  routines = [],
  dietPlan = null,
  nutrition = null,
  supplements = null,
  coachName = 'مربی ارشد شایان اصفهانی‌زاده',
  gymName = 'باشگاه ورزشی بیوپاد (BioPod High-Performance)',
  coachPhone = '',
  coachTitle = 'مربی ارشد رسمی فدراسیون بدنسازی و پرورش اندام',
}) {
  const fileInputRef = useRef(null)
  const previewRef = useRef(null)
  const stampInputRef = useRef(null)
  const copyTimerRef = useRef(null)

  const targetPerson = selectedTrainee || athlete || {
    name: mode === 'coach' ? 'شاگرد اختصاصی' : 'ورزشکار',
    age: 28,
    gender: 'male',
    weightKg: 78,
    heightCm: 178,
    bodyFatPct: 14,
    goal: 'هایپرتروفی و توان بیشینه',
    medicalNotes: '',
  }

  const isCoachMode = mode === 'coach' || Boolean(selectedTrainee)

  const [selectedThemeId, setSelectedThemeId] = useState('blue')
  const theme = THEME_PALETTES[selectedThemeId] || THEME_PALETTES.blue
  const [density, setDensity] = useState('standard')
  const [pageBreakPerRoutine, setPageBreakPerRoutine] = useState(false)

  const [docGymName, setDocGymName] = useState(gymName)
  const [docCoachName, setDocCoachName] = useState(
    isCoachMode ? coachName : (targetPerson.name || 'ورزشکار بیوپاد')
  )
  const [docSubtitle, setDocSubtitle] = useState(
    isCoachMode
      ? 'مرکز تخصصی سنجش عملکرد، هایپرتروفی و ارتقای توان بیومکانیک'
      : 'برنامه شخصی‌سازی‌شده تمرین، رژیم غذایی و مکمل‌های ورزشی'
  )
  const [cycleDuration, setCycleDuration] = useState('۴ هفته')
  const [customLogoUrl, setCustomLogoUrl] = useState(null)
  const [customStampUrl, setCustomStampUrl] = useState(null)
  const [showConfigPanel, setShowConfigPanel] = useState(false)
  const [copied, setCopied] = useState(false)

  const [includeWorkouts, setIncludeWorkouts] = useState(true)
  const [includeExerciseGifs, setIncludeExerciseGifs] = useState(true)
  const [includeVolumeStats, setIncludeVolumeStats] = useState(true)
  const [includeDiet, setIncludeDiet] = useState(true)
  const [includeHydration, setIncludeHydration] = useState(true)
  const [includeSupplements, setIncludeSupplements] = useState(true)
  const [includeBiometrics, setIncludeBiometrics] = useState(true)
  const [includeBranding, setIncludeBranding] = useState(true)
  const [includeQrCode, setIncludeQrCode] = useState(true)
  const [includeSignature, setIncludeSignature] = useState(true)
  const [includeRpeGuide, setIncludeRpeGuide] = useState(true)
  const [selectedDietDayKey, setSelectedDietDayKey] = useState('all')

  const todayJalali = useMemo(() => formatPersianDateLong(new Date()), [])
  const docCode = useMemo(() => {
    const raw = targetPerson?.id ? String(targetPerson.id).slice(-4) : '7891'
    return `BP-${raw.toUpperCase()}`
  }, [targetPerson?.id])
  const qrVerifyUrl = useMemo(() => `https://biopod.app/verify/plan/${docCode}`, [docCode])

  const effectiveSupplements = useMemo(
    () => normalizeSupplements(supplements, nutrition, dietPlan),
    [supplements, nutrition, dietPlan]
  )
  const effectiveRoutines = useMemo(
    () => normalizeRoutines(routines, selectedTrainee),
    [routines, selectedTrainee]
  )
  const weeklyEnergySummary = useMemo(
    () => computeWeeklyEnergySummary(effectiveRoutines, targetPerson, nutrition, dietPlan),
    [effectiveRoutines, targetPerson, nutrition, dietPlan]
  )
  const muscleVolumeSummary = useMemo(
    () => computeMuscleVolumeSummary(effectiveRoutines),
    [effectiveRoutines]
  )
  const normalizedWeeklyDays = useMemo(
    () => normalizeWeeklyDays(dietPlan, nutrition),
    [dietPlan, nutrition]
  )

  // Hide bottom TabBar dock, lock background scroll, and support Escape dismissal
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    const origOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      if (showConfigPanel) {
        setShowConfigPanel(false)
      } else {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('hide-tabbar')
      document.body.style.overflow = origOverflow
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [isOpen, showConfigPanel, onClose])

  const handlePrint = useCallback(() => {
    const prevTitle = document.title
    const safeName = String(targetPerson?.name || 'برنامه').trim().replace(/\s+/g, '-')
    document.title = `برنامه-${safeName}-${docCode}`
    const restoreTitle = () => {
      document.title = prevTitle
      window.removeEventListener('afterprint', restoreTitle)
    }
    window.addEventListener('afterprint', restoreTitle)
    window.print()
    setTimeout(restoreTitle, 1500)
  }, [targetPerson?.name, docCode])

  if (!isOpen) return null

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setCustomLogoUrl(reader.result)
    reader.readAsDataURL(file)
  }

  const handleRemoveLogo = () => {
    setCustomLogoUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleStampUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setCustomStampUrl(reader.result)
    reader.readAsDataURL(file)
  }

  const handleCopyText = () => {
    const text = buildPlanShareText({
      docGymName,
      docCoachName,
      targetPerson,
      todayJalali,
      docCode,
      includeWorkouts,
      effectiveRoutines,
      includeDiet,
      nutrition,
      normalizedWeeklyDays,
      includeSupplements,
      effectiveSupplements,
    })
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 3000)
    })
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `برنامه ورزشی ${targetPerson?.name}`,
          text: `برنامه اختصاصی ${targetPerson?.name} صادره از ${docGymName}`,
        })
      } catch {
        // Ignored if cancelled
      }
    } else {
      handleCopyText()
    }
  }

  const scrollToTarget = (selector) => {
    const el = previewRef.current?.querySelector(selector)
    if (!el) return
    el.focus?.({ preventScroll: true })
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const densityStyles = DENSITY_CONFIG[density] || DENSITY_CONFIG.standard
  const uiScope = {
    copied, customLogoUrl, customStampUrl, cycleDuration, density, docCoachName, docGymName,
    effectiveRoutinesCount: effectiveRoutines.length, fileInputRef, handleCopyText,
    handleLogoUpload, handleNativeShare, handlePrint, handleRemoveLogo, handleStampUpload,
    includeBiometrics, includeBranding, includeDiet, includeExerciseGifs, includeHydration,
    includeQrCode, includeRpeGuide, includeSignature, includeSupplements, includeVolumeStats,
    includeWorkouts, normalizedWeeklyDays, onClose, pageBreakPerRoutine, selectedDietDayKey,
    selectedThemeId, setCustomStampUrl, setCycleDuration, setDensity, setDocCoachName,
    setDocGymName, setIncludeBiometrics, setIncludeBranding, setIncludeDiet,
    setIncludeExerciseGifs, setIncludeHydration, setIncludeQrCode, setIncludeRpeGuide,
    setIncludeSignature, setIncludeSupplements, setIncludeVolumeStats, setIncludeWorkouts,
    setPageBreakPerRoutine, setSelectedDietDayKey, setSelectedThemeId, setShowConfigPanel,
    showConfigPanel, stampInputRef,
  }
  const docScope = {
    coachPhone, coachTitle, customLogoUrl, customStampUrl, cycleDuration, densityStyles,
    docCoachName, docCode, docGymName, docSubtitle, effectiveRoutines, effectiveSupplements,
    includeExerciseGifs, includeHydration, includeQrCode, includeRpeGuide, includeVolumeStats,
    muscleVolumeSummary, normalizedWeeklyDays, nutrition, pageBreakPerRoutine, qrVerifyUrl,
    selectedDietDayKey, targetPerson, theme, todayJalali, weeklyEnergySummary,
  }

  const sections = [
    { id: 'workouts', title: 'برنامه تمرین', visible: includeWorkouts && effectiveRoutines.length > 0, render: renderWorkouts },
    { id: 'nutrition', title: 'برنامه تغذیه', visible: includeDiet && (normalizedWeeklyDays.length > 0 || nutrition), render: renderNutrition },
    { id: 'supplements', title: 'مکمل‌ها', visible: includeSupplements && effectiveSupplements.length > 0, render: renderSupplements },
  ].filter(section => section.visible)

  const showRoutineJump = includeWorkouts && effectiveRoutines.length > 1

  return (
    <div className="plan-export-modal" role="dialog" aria-modal="true" aria-labelledby="plan-export-title" dir="rtl">
      {renderControlBar(uiScope)}
      {showConfigPanel && renderConfigPanel(uiScope)}
      <div className="plan-export-preview" ref={previewRef}>
        <nav className="plan-export-jump print:hidden" aria-label="ابزار و پرش سریع به بخش‌های برنامه">
          <button
            type="button"
            className="plan-export-settings-button plan-export-secondary-btn shrink-0"
            aria-label="شخصی‌سازی سند"
            aria-expanded={showConfigPanel}
            aria-controls={showConfigPanel ? 'plan-export-settings' : undefined}
            onClick={() => setShowConfigPanel(prev => !prev)}
          >
            <Icon name="adjustments" size={16} />
            <span>تنظیمات</span>
          </button>
          {sections.length > 1 && sections.map(({ id, title }) => (
            <button key={id} type="button" className="plan-export-jump-pill" onClick={() => scrollToTarget(`[data-export-section="${id}"]`)}>
              {title}
            </button>
          ))}
          {showRoutineJump && effectiveRoutines.map((r, idx) => (
            <button key={r.id || idx} type="button" className="plan-export-jump-pill plan-export-jump-pill--sub" onClick={() => scrollToTarget(`[data-export-routine="${idx}"]`)}>
              {`جلسه ${toPersianDigits(idx + 1)}`}
            </button>
          ))}
        </nav>

        <article
          id="biopod-plan-printable-canvas"
          data-density={density}
          className={`plan-export-paper ${densityStyles.gap} ${densityStyles.fontSize}`}
          style={{ '--export-accent': theme.primaryColor, '--export-tint': theme.primaryBorder }}
        >
          <header className="plan-export-cover">
            <div className="plan-export-cover-title">
              <h2>برنامه شخصی{includeBiometrics && targetPerson?.name && <span> {targetPerson.name}</span>}</h2>
              {includeWorkouts && effectiveRoutines.length > 0 && (
                <span className="plan-export-cover-badge">{toPersianDigits(effectiveRoutines.length)} جلسه تمرینی</span>
              )}
            </div>
            {includeBranding && renderLetterhead(docScope)}
          </header>

          {includeBiometrics && renderDemographics(docScope)}

          {sections.length > 0 ? (
            sections.map(({ id, title, render }) => (
              <section key={id} data-export-section={id} tabIndex={-1} aria-label={title}>
                {render(docScope)}
              </section>
            ))
          ) : (
            <div className="plan-export-empty print:hidden">
              <p>هیچ بخشی برای نمایش در سند انتخاب نشده است.</p>
              <button type="button" onClick={() => setShowConfigPanel(true)}>باز کردن تنظیمات سند</button>
            </div>
          )}

          {includeSignature && renderSignature(docScope)}
          {renderFooter(docScope)}
        </article>
      </div>
    </div>
  )
}
