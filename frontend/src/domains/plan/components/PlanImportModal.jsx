import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { mergePlan } from '../../workout/lib/plan-share.js'
import { CATALOGUE } from '../../exercises/lib/exercises.js'
import { activeProfile, profileEquipment, eqAvailable } from '../../exercises/lib/equipment.js'
import { equipmentProfileSheet } from '@app/sheets.jsx'
import {
  SPORTS_CONFIG,
  downloadExercisesCatalog,
  generateAiPrompt,
  parseAndNormalizePlan
} from '../../workout/lib/plan-importer.js'
import TextToRoutineTab from './text-parser/TextToRoutineTab.jsx'

export default function PlanImportModal({ isOpen, onClose }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [importTab, setImportTab] = useState('text') // 'text' | 'json'

  // Active equipment profile and count of available exercises (only needed on the JSON tab)
  const activeProf = useMemo(() => activeProfile(S), [S])
  const availableExercisesCount = useMemo(() => {
    if (importTab !== 'json') return 0
    let list = CATALOGUE || []
    if (activeProf || S?.equipFilterOn) {
      const have = activeProf ? profileEquipment(activeProf) : []
      list = list.filter(e => eqAvailable(have, e))
    }
    return list.length
  }, [importTab, activeProf, S?.equipFilterOn])

  // Discipline state - Default checked on بدنسازی (Bodybuilding)
  const [isBodybuildingDefault, setIsBodybuildingDefault] = useState(true)
  const [selectedSport, setSelectedSport] = useState('bodybuilding')

  // Sample and Prompt states
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)
  const [showJsonPreview, setShowJsonPreview] = useState(false)

  // Upload and parsing states
  const [mode, setMode] = useState('file') // 'file' | 'paste'
  const [pasteText, setPasteText] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [parsedResult, setParsedResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [replaceSchedule, setReplaceSchedule] = useState(true)
  const [strictCatalog, setStrictCatalog] = useState(true)

  const fileInputRef = useRef(null)

  // Reset or initialize on open + Escape key to close
  useEffect(() => {
    if (!isOpen) return
    setErrorMessage('')
    setCopiedPrompt(false)
    setCopiedJson(false)
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  // Handle sport checkbox toggle
  const handleBodybuildingToggle = (checked) => {
    setIsBodybuildingDefault(checked)
    if (checked) {
      setSelectedSport('bodybuilding')
    }
  }

  const handleSelectSport = (sportKey) => {
    setSelectedSport(sportKey)
    if (sportKey === 'bodybuilding') {
      setIsBodybuildingDefault(true)
    } else {
      setIsBodybuildingDefault(false)
    }
  }

  const activeSportConfig = SPORTS_CONFIG[selectedSport] || SPORTS_CONFIG.bodybuilding

  // Copy AI prompt to clipboard
  const handleCopyPrompt = async () => {
    try {
      const promptText = generateAiPrompt(selectedSport, S)
      await navigator.clipboard.writeText(promptText)
      setCopiedPrompt(true)
      toast('دستور هوش مصنوعی کپی شد!')
      setTimeout(() => setCopiedPrompt(false), 2500)
    } catch {
      toast('خطا در کپی پرامپت')
    }
  }

  // Download filtered catalog tailored to equipment
  const handleDownloadCatalog = async () => {
    try {
      await downloadExercisesCatalog(S, selectedSport)
      toast(`بانک شناسه‌ها دانلود شد (${fmtNum(availableExercisesCount)} حرکت)`)
    } catch {
      toast('خطا در دانلود بانک شناسه‌ها')
    }
  }

  // Copy sample JSON string
  const handleCopySampleJson = async () => {
    try {
      const jsonStr = JSON.stringify(activeSportConfig.samplePlan, null, 2)
      await navigator.clipboard.writeText(jsonStr)
      setCopiedJson(true)
      toast('متن نمونه JSON کپی شد!')
      setTimeout(() => setCopiedJson(false), 2500)
    } catch {
      toast('خطا در کپی JSON')
    }
  }

  // Process text or file content
  const processJsonContent = useCallback((rawContent, srcName = '', srcSize = 0) => {
    setErrorMessage('')
    try {
      const res = parseAndNormalizePlan(rawContent, S.unit || 'kg', {
        selectedSport,
        strictCatalog
      })
      setParsedResult(res)
      if (srcName) {
        setFileName(srcName)
        setFileSize(srcSize)
      }
      toast(`برنامه با موفقیت بررسی شد (${res.routineCount} روتین)`)
    } catch (err) {
      setParsedResult(null)
      setErrorMessage(err.message || 'خطا در خواندن فایل برنامه')
    }
  }, [S.unit, selectedSport, strictCatalog, toast])

  const handleSwitchToJsonWithText = useCallback((rawJson) => {
    setImportTab('json')
    setMode('paste')
    setPasteText(rawJson)
    if (rawJson?.trim()) {
      processJsonContent(rawJson, 'متن الصاق‌شده')
    }
  }, [processJsonContent])

  // Handle file input change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result
      processJsonContent(content, file.name, file.size)
    }
    reader.onerror = () => {
      setErrorMessage('خطا در باز کردن فایل.')
    }
    reader.readAsText(file)
  }

  // Drag and Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const file = e.dataTransfer.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      setErrorMessage('لطفاً یک فایل با پسوند .json انتخاب کنید.')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result
      processJsonContent(content, file.name, file.size)
    }
    reader.readAsText(file)
  }

  // Handle manual paste text change
  const handlePasteChange = (e) => {
    const val = e.target.value
    setPasteText(val)
    if (val.trim()) {
      processJsonContent(val, 'متن الصاق‌شده')
    } else {
      setParsedResult(null)
      setErrorMessage('')
    }
  }

  // Final Import action
  const handleApplyImport = () => {
    if (!parsedResult?.bundle) return

    update(s => {
      mergePlan(s, parsedResult.bundle, { schedule: replaceSchedule })
    })

    toast(`برنامه با موفقیت اضافه شد (${parsedResult.routineCount} روتین جدید)`)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="plan-import-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="plan-import-title">
      <div className="plan-import-modal" onClick={e => e.stopPropagation()}>
        {/* Grab bar for mobile feel */}
        <div className="modal-grab-bar" />

        {/* Modal Header */}
        <div className="modal-hdr gap-2.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-500/10">
            <IllustratedIcon name="routineImport" size={35} />
          </span>
          <div className="modal-hdr-text">
            <h2 id="plan-import-title">درون‌ریزی برنامه تمرینی</h2>
            <p className="modal-sub">
              {importTab === 'text'
                ? 'متن برنامه را بنویسید یا از مربی و چت کپی کنید؛ حرکات و ست‌ها خودکار استخراج می‌شوند.'
                : 'قالب استاندارد JSON را با هوش مصنوعی بسازید و فایل یا متن آن را بارگذاری کنید.'}
            </p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label={t('Cancel')} title={t('Cancel')}>
            <Icon name="xmark" />
          </button>
        </div>

        {/* Tab Switcher: Text Parser vs Advanced JSON */}
        <div className="flex items-center gap-1.5 p-1 mx-4 sm:mx-5 mt-3 mb-1 rounded-xl bg-[var(--surface-3)] border border-black/5 dark:border-white/5 shrink-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={importTab === 'text'}
            onClick={() => setImportTab('text')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 ${
              importTab === 'text'
                ? 'bg-white dark:bg-slate-800 text-[var(--label)] shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
            }`}
          >
            <IllustratedIcon name="note" size={20} />
            <span>متن هوشمند / عامیانه</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={importTab === 'json'}
            onClick={() => setImportTab('json')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all border-0 cursor-pointer flex items-center justify-center gap-1.5 ${
              importTab === 'json'
                ? 'bg-white dark:bg-slate-800 text-[var(--label)] shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
            }`}
          >
            <IllustratedIcon name="routineImport" size={20} />
            <span>فایل پیشرفته JSON</span>
          </button>
        </div>

        <div className="modal-scroll-body">
          {importTab === 'text' ? (
            <TextToRoutineTab onClose={onClose} onSwitchToJson={handleSwitchToJsonWithText} />
          ) : (
            <>
              {/* INTRO: Guidance on equipment & sport selection to optimize tokens */}
              <div className="setup-guidance-card">
            <div className="guidance-hdr">
              <Icon name="info" size={17} />
              <span>پیش از شروع: تنظیم تجهیزات جهت کاهش مصرف توکن</span>
            </div>
            <p>
              برای دریافت بهترین بازخورد، ابتدا وسایل ورزشی در دسترستان (مانند دمبل، هالتر، کش، یا باشگاه) و نوع ورزش را مشخص کنید.
              با محدود کردن تجهیزات، بانک شناسه‌ها دقیقاً بر اساس وسایل شما فیلتر می‌شود تا هوش مصنوعی حرکات غیرممکن ندهد و <strong>توکن بسیار کمتری در هوش مصنوعی مصرف شود</strong>.
            </p>
            <button
              type="button"
              className="guidance-equip-btn"
              onClick={() => equipmentProfileSheet(activeProf || null)}
            >
              <Icon name="wrench" size={14} />
              <span className="guidance-equip-btn-label">
                {activeProf
                  ? `پروفایل فعال: «${activeProf.name}» (${fmtNum(activeProf.equipment?.length || 0)} وسیله)`
                  : 'تجهیزات: تمام وسایل فعال (تنظیم کنید)'}
              </span>
              <Icon name="pencil" size={13} className="guidance-equip-btn-edit-icon" />
            </button>
          </div>

          {/* STEP 0: Discipline Selection */}
          <div className="import-step-card discipline-card">
            <div className="step-badge-row">
              <span className="step-num">تنظیمات رشته</span>
              <span className="step-title">انتخاب ورزش و چارچوب تمرینی</span>
            </div>

            {/* Default Bodybuilding Checkbox */}
            <div className={`discipline-toggle-row ${isBodybuildingDefault ? 'selected' : ''}`}>
              <label className="discipline-check-label">
                <input
                  type="checkbox"
                  className="hidden-checkbox"
                  checked={isBodybuildingDefault}
                  onChange={e => handleBodybuildingToggle(e.target.checked)}
                />
                <div className={`custom-checkbox-box ${isBodybuildingDefault ? 'checked' : ''}`}>
                  {isBodybuildingDefault && <Icon name="check" size={14} />}
                </div>
                <div className="discipline-check-info">
                  <div className="discipline-name">
                    <span>ورزش پیش‌فرض: بدنسازی و هایپرتروفی</span>
                    {isBodybuildingDefault ? (
                      <span className="active-chip">پیش‌فرض فعال</span>
                    ) : (
                      <span className="active-chip inactive">تغییر یافته</span>
                    )}
                  </div>
                  <div className="discipline-desc">
                    {isBodybuildingDefault
                      ? 'تمرکز بر رشد عضلانی، ست‌ها و تکرارهای ۸-۱۲ تایی و اسپلیت روزانه.'
                      : 'حالت سفارشی: یکی از رشته‌های زیر را جهت تولید قالب اختصاصی انتخاب کنید.'}
                  </div>
                </div>
              </label>
            </div>

            {/* Alternative Sports Selector - Shown if bodybuilding unchecked or user explores other disciplines */}
            {!isBodybuildingDefault && (
              <div className="other-sports-wrapper">
                <div className="other-sports-lead">
                  یک رشته ورزشی را انتخاب کنید تا قالب و دستور هوش مصنوعی متناسب با آن تغییر کند:
                </div>
                <div className="sports-chips-grid">
                  {Object.values(SPORTS_CONFIG).map(sport => {
                    const isSelected = selectedSport === sport.id
                    return (
                      <button
                        key={sport.id}
                        type="button"
                        className={`sport-chip-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => handleSelectSport(sport.id)}
                      >
                        <div className="sport-chip-icon">
                          <Icon name={sport.icon} size={18} />
                        </div>
                        <div className="sport-chip-text">
                          <span className="sport-chip-title">{sport.nameFa}</span>
                          <span className="sport-chip-tag">{sport.tagFa}</span>
                        </div>
                        {isSelected && <Icon name="check" size={16} className="sport-chip-check" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* STEP 1: Filtered Catalog & AI Prompt */}
          <div className="import-step-card">
            <div className="step-badge-row">
              <span className="step-num">گام ۱</span>
              <span className="step-title">دریافت بانک شناسه‌ها و پرامپت هوش مصنوعی</span>
            </div>
            <p className="step-desc">
              فایل JSON بانک شناسه‌ها را دانلود کرده و همراه با پرامپت آماده، به هوش مصنوعی (مانند ChatGPT، Claude یا DeepSeek) ضمیمه کنید:
            </p>

            <div className="actions-button-grid">
              <button
                type="button"
                className="step-action-btn primary-action"
                onClick={handleDownloadCatalog}
              >
                <div className="btn-icon-wrap">
                  <Icon name="download" />
                </div>
                <div className="btn-label-wrap">
                  <span className="btn-main-text">دانلود بانک شناسه‌ها (JSON فیلترشده)</span>
                  <span className="btn-sub-text">
                    {activeProf
                      ? `${fmtNum(availableExercisesCount)} حرکت متناسب با «${activeProf.name}» • حداقل توکن`
                      : `${fmtNum(availableExercisesCount)} حرکت • برای توکن کمتر، تجهیزات را محدود کنید`}
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`step-action-btn secondary-action ${copiedPrompt ? 'success' : ''}`}
                onClick={handleCopyPrompt}
              >
                <div className="btn-icon-wrap">
                  <Icon name={copiedPrompt ? 'check' : 'copy'} />
                </div>
                <div className="btn-label-wrap">
                  <span className="btn-main-text">{copiedPrompt ? 'پرامپت کپی شد!' : 'کپی دستور هوش مصنوعی (پرامپت)'}</span>
                  <span className="btn-sub-text">متن آماده برای ارسال همراه با فایل JSON</span>
                </div>
              </button>
            </div>

            <div className="catalog-info-hint">
              <Icon name="info" size={16} className="hint-icon" />
              <div className="hint-text">
                <strong>چرا فایل JSON شناسه‌ها ضروری است؟</strong>
                این فایل شامل شناسه‌های معتبر (id)، نام‌های فارسی و انگلیسی و ساختار خروجی استاندارد است. هوش مصنوعی بر اساس این شناسه‌ها برنامه را می‌سازد تا حرکات در برنامه دارای انیمیشن و ویدیو باشند.
              </div>
            </div>

            {/* Toggleable Sample JSON Viewer */}
            <div className="json-preview-accordion">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => setShowJsonPreview(!showJsonPreview)}
              >
                <span>{showJsonPreview ? 'بستن پیش‌نمایش کد نمونه' : 'مشاهده ساختار استاندارد خروجی هوش مصنوعی'}</span>
                <Icon name={showJsonPreview ? 'chevronUp' : 'chevronDown'} size={14} />
              </button>

              {showJsonPreview && (
                <div className="json-preview-body">
                  <div className="json-preview-header">
                    <span>قالب استاندارد {activeSportConfig.nameFa}</span>
                    <button type="button" className="copy-json-mini-btn" onClick={handleCopySampleJson}>
                      <Icon name={copiedJson ? 'check' : 'copy'} size={12} />
                      <span>{copiedJson ? 'کپی شد' : 'کپی کد'}</span>
                    </button>
                  </div>
                  <pre className="json-code-block" dir="ltr">
                    <code>{JSON.stringify(activeSportConfig.samplePlan, null, 2)}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* STEP 2: Upload File & Drag and Drop */}
          <div className="import-step-card">
            <div className="step-badge-row">
              <span className="step-num">گام ۲</span>
              <span className="step-title">آپلود یا کشیدن فایل برنامه (Drag & Drop)</span>
            </div>

            {/* Mode Switcher */}
            <div className="upload-tabs">
              <button
                type="button"
                className={`upload-tab-btn ${mode === 'file' ? 'active' : ''}`}
                onClick={() => setMode('file')}
              >
                <Icon name="download" size={14} />
                <span>آپلود فایل JSON</span>
              </button>
              <button
                type="button"
                className={`upload-tab-btn ${mode === 'paste' ? 'active' : ''}`}
                onClick={() => setMode('paste')}
              >
                <Icon name="note" size={14} />
                <span>چسباندن متن مستقیم</span>
              </button>
            </div>

            {mode === 'file' ? (
              <div
                className={`drag-drop-zone ${isDragging ? 'dragging' : ''} ${parsedResult ? 'has-success' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden-file-input"
                  onChange={handleFileChange}
                />
                <div className="drop-icon-circle">
                  {parsedResult ? <Icon name="check" size={28} /> : <IllustratedIcon name="routineImport" size={39} />}
                </div>
                <div className="drop-zone-text">
                  <div className="drop-primary-prompt">
                    {parsedResult ? 'فایل با موفقیت خوانده شد' : 'فایل JSON را به اینجا بکشید یا کلیک کنید'}
                  </div>
                  <div className="drop-secondary-hint">
                    {fileName ? `${fileName} (${(fileSize / 1024).toFixed(1)} کیلوبایت)` : 'پشتیبانی از فرمت‌های استاندارد .json با درگ و دراپ'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="paste-area-wrapper">
                <textarea
                  className="paste-textarea"
                  dir="ltr"
                  placeholder='{ "opengym_plan": 1, "name": "...", "routines": [ ... ] }'
                  value={pasteText}
                  onChange={handlePasteChange}
                  rows={6}
                />
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="import-error-banner">
                <Icon name="warning" size={16} />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* STEP 3: Preview and Confirmation */}
          {parsedResult && (
            <div className="import-step-card preview-card">
              <div className="step-badge-row">
                <span className="step-num success">تأیید</span>
                <span className="step-title">پیش‌نمایش برنامه آماده درون‌ریزی</span>
              </div>

              <div className="plan-summary-badge">
                <div className="plan-name-title">
                  <IllustratedIcon name="workoutExercises" size={25} />
                  <h4>{parsedResult.bundle.name || 'برنامه تمرینی'}</h4>
                </div>
                <div className="plan-metrics-row">
                  <span className="metric-pill">
                    <strong>{parsedResult.routineCount}</strong> روتین
                  </span>
                  <span className="metric-pill">
                    <strong>{parsedResult.exerciseCount}</strong> حرکت ورزشی
                  </span>
                  <span className="metric-pill">
                    واحد: <strong>{parsedResult.bundle.unit}</strong>
                  </span>
                </div>
              </div>

              {/* Routine list pills */}
              <div className="preview-routines-list">
                {parsedResult.bundle.routines.map((routine, idx) => (
                  <div key={routine.id || idx} className="preview-routine-row">
                    <div className="routine-meta">
                      <span className="routine-idx">{idx + 1}</span>
                      <span className="routine-title">{routine.name}</span>
                    </div>
                    <span className="routine-ex-count">{routine.ex?.length || 0} حرکت</span>
                  </div>
                ))}
              </div>

              {/* Warning for unverified / invalid exercises dropped to protect catalog */}
              {parsedResult.unresolvedCount > 0 && (
                <div className="p-3 mb-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Icon name="warning" size={15} />
                    <span>
                      {parsedResult.unresolvedCount} حرکت نامعتبر شناسایی و از ورود آنها به کاتالوگ جلوگیری شد.
                    </span>
                  </div>
                  <div className="text-[11px] opacity-85 leading-relaxed">
                    این حرکات در کاتالوگ رسمی وجود نداشتند و برای پیشگیری از آلوده شدن کاتالوگ با موارد جعلی حذف شدند.
                  </div>
                </div>
              )}

              {/* Strict catalog mode toggle */}
              <label className="schedule-toggle-row">
                <input
                  type="checkbox"
                  checked={strictCatalog}
                  onChange={e => {
                    const next = e.target.checked
                    setStrictCatalog(next)
                    if (mode === 'paste' && pasteText) {
                      processJsonContent(pasteText, 'متن الصاق‌شده')
                    }
                  }}
                />
                <span>حالت امن: فقط حرکات معتبر کاتالوگ (جلوگیری از ساخت حرکات نامعتبر)</span>
              </label>

              {/* Replace schedule toggle */}
              <label className="schedule-toggle-row">
                <input
                  type="checkbox"
                  checked={replaceSchedule}
                  onChange={e => setReplaceSchedule(e.target.checked)}
                />
                <span>جایگزینی تقویم هفتگی با روزهای این برنامه</span>
              </label>
            </div>
          )}
            </>
          )}
        </div>

        {importTab === 'json' && (
          <div className="modal-actions-footer">
            <button type="button" className="modal-btn ghost" onClick={onClose}>
              {t('Cancel')}
            </button>
            <button
              type="button"
              className="modal-btn primary"
              disabled={!parsedResult}
              onClick={handleApplyImport}
            >
              <Icon name="download" size={16} />
              <span>ایمپورت و ذخیره در برنامه</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
