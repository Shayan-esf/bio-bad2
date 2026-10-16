import { useState } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { lastBW } from '../../../../../lib/history/history.js'
import {
  DEFAULT_NUTRITION_TARGETS,
  DEFAULT_NUTRITION_PRESETS,
  VITAMIN_CATALOG,
  MEDICAL_SUPPLEMENTS_CATALOG,
} from '../../../../../lib/nutrition/nutrition.js'

export default function NutritionSettingsSection({ S, onUpdateTargets, onUpdatePresets }) {
  const isFa = baseLang(getLang()) === 'fa'
  const bw = lastBW(S)
  const currentWeight = bw && bw.w ? bw.w : null

  const targets = S?.nutrition?.targets || DEFAULT_NUTRITION_TARGETS
  const presets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS

  const [mode, setMode] = useState(targets.mode || 'smart')
  const [ratio, setRatio] = useState(targets.proteinPerKg || 2.0)
  const [manualProtein, setManualProtein] = useState(targets.manualProtein || 160)
  const [creatineTarget, setCreatineTarget] = useState(targets.creatineTarget || 5)
  const [activeVitamins, setActiveVitamins] = useState(targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin'])
  const [activeMedicalSupplements, setActiveMedicalSupplements] = useState(targets.activeMedicalSupplements || [])
  const [showVitaminsInTodayCard, setShowVitaminsInTodayCard] = useState(Boolean(targets.showVitaminsInTodayCard))
  const [showMedicalInTodayCard, setShowMedicalInTodayCard] = useState(Boolean(targets.showMedicalInTodayCard))

  // New preset form state
  const [showAddPreset, setShowAddPreset] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [newCreatine, setNewCreatine] = useState('')
  const [newType, setNewType] = useState('protein')

  const handleSaveTargets = () => {
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  const toggleShowVitaminsInCard = () => {
    const nextVal = !showVitaminsInTodayCard
    setShowVitaminsInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard: nextVal,
      showMedicalInTodayCard,
    })
  }

  const toggleShowMedicalInCard = () => {
    const nextVal = !showMedicalInTodayCard
    setShowMedicalInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard: nextVal,
    })
  }

  const toggleVitamin = vId => {
    const next = activeVitamins.includes(vId)
      ? activeVitamins.filter(id => id !== vId)
      : [...activeVitamins, vId]
    setActiveVitamins(next)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins: next,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  const toggleMedicalSupplement = mId => {
    const next = activeMedicalSupplements.includes(mId)
      ? activeMedicalSupplements.filter(id => id !== mId)
      : [...activeMedicalSupplements, mId]
    setActiveMedicalSupplements(next)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements: next,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  const handleAddPreset = e => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const p = parseFloat(newProtein) || 0
    const c = parseFloat(newCreatine) || 0

    const newPresetObj = {
      id: `p-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      amount: 1,
      unit: isFa ? 'سروینگ' : 'serving',
      proteinGrams: p,
      creatineGrams: c,
      icon: newType === 'creatine' ? 'bolt' : 'cup',
      tone: newType === 'creatine' ? 'blue' : 'amber',
    }

    const nextPresets = [...presets, newPresetObj]
    onUpdatePresets(nextPresets)
    setNewTitle('')
    setNewProtein('')
    setNewCreatine('')
    setShowAddPreset(false)
  }

  const handleDeletePreset = id => {
    const next = presets.filter(p => p.id !== id)
    onUpdatePresets(next)
  }

  const handleResetPresets = () => {
    onUpdatePresets([...DEFAULT_NUTRITION_PRESETS])
  }

  const calculatedSmartProtein = currentWeight ? Math.round(currentWeight * ratio) : Math.round(160)

  return (
    <div className="flex flex-col gap-5">
      {/* Target Configuration Card */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <CardIcon name="gear" tone="purple" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
              {isFa ? 'نحوه محاسبه و اهداف روزانه' : 'Target Calculation'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {isFa ? 'تعیین مقدار هدف پروتئین و کراتین روزانه' : 'Set your daily goals'}
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-2)] mb-4">
          <button
            type="button"
            onClick={() => { setMode('smart'); handleSaveTargets(); }}
            className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              mode === 'smart'
                ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'محاسبه هوشمند بر پایه وزن' : 'Smart (Weight-based)'}
          </button>
          <button
            type="button"
            onClick={() => { setMode('manual'); handleSaveTargets(); }}
            className={`py-2 px-3 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              mode === 'manual'
                ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'هدف عددی دستی' : 'Manual Target'}
          </button>
        </div>

        {/* Smart Mode Parameters */}
        {mode === 'smart' ? (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--label-2)] font-medium">
                {isFa ? 'آخرین وزن ثبت‌شده:' : 'Current Bodyweight:'}
              </span>
              <span className="font-extrabold text-[var(--label)]">
                {currentWeight ? `${toPersianDigits(currentWeight)} ${isFa ? 'کیلوگرم' : 'kg'}` : (isFa ? 'ثبت نشده (پیش‌فرض ۸۰)' : 'None')}
              </span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[var(--label-2)] font-medium">
                {isFa ? 'ضریب پروتئین ورزشی:' : 'Protein Ratio:'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="3.5"
                  value={ratio}
                  onChange={e => { setRatio(e.target.value); }}
                  onBlur={handleSaveTargets}
                  className="w-16 px-2 py-1 rounded-md bg-[var(--surface)] border border-black/10 dark:border-white/10 text-center font-bold text-[13px] text-[var(--label)]"
                />
                <span className="text-[11px] text-[var(--label-3)]">{isFa ? 'گرم/کیلو' : 'g/kg'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[13px]">
              <span className="text-amber-500 font-bold">{isFa ? 'هدف محاسبه‌شده روزانه:' : 'Resulting Target:'}</span>
              <span className="text-[16px] font-extrabold text-amber-500">
                {toPersianDigits(calculatedSmartProtein)} {isFa ? 'گرم پروتئین' : 'g'}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4 flex items-center justify-between gap-3">
            <span className="text-[13px] text-[var(--label-2)] font-medium">
              {isFa ? 'هدف روزانه پروتئین:' : 'Daily Target Protein:'}
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="50"
                max="500"
                value={manualProtein}
                onChange={e => setManualProtein(e.target.value)}
                onBlur={handleSaveTargets}
                className="w-20 px-2 py-1 rounded-md bg-[var(--surface)] border border-black/10 dark:border-white/10 text-center font-bold text-[13px] text-[var(--label)]"
              />
              <span className="text-[11px] text-[var(--label-3)]">{isFa ? 'گرم' : 'g'}</span>
            </div>
          </div>
        )}

        {/* Creatine Target Input */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3">
          <span className="text-[13px] text-[var(--label-2)] font-medium">
            {isFa ? 'هدف روزانه کراتین مونوهیدرات:' : 'Daily Creatine Target:'}
          </span>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="1"
              min="0"
              max="20"
              value={creatineTarget}
              onChange={e => setCreatineTarget(e.target.value)}
              onBlur={handleSaveTargets}
              className="w-16 px-2 py-1 rounded-md bg-[var(--surface)] border border-black/10 dark:border-white/10 text-center font-bold text-[13px] text-[var(--label)]"
            />
            <span className="text-[11px] text-[var(--label-3)]">{isFa ? 'گرم' : 'g'}</span>
          </div>
        </div>
      </div>

      {/* Active Essential Vitamins Configuration */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <CardIcon name="sparkles" tone="mint" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
                {isFa ? 'ویتامین‌ها و مکمل‌های مدنظر' : 'Monitored Supplements'}
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)]">
                {isFa ? 'کدام مکمل‌ها در چک‌لیست روزانه نمایش داده شوند' : 'Select supplements to track'}
              </p>
            </div>
          </div>

          {/* Toggle for Today Card Widget Visibility */}
          <label className="inline-flex items-center gap-2 cursor-pointer bg-[var(--surface-2)] border border-black/5 dark:border-white/5 px-2.5 py-1.5 rounded-xl shrink-0">
            <input
              type="checkbox"
              checked={showVitaminsInTodayCard}
              onChange={toggleShowVitaminsInCard}
              className="accent-purple-500 w-4 h-4 rounded cursor-pointer"
            />
            <span className="text-[11.5px] font-bold text-[var(--label)] select-none">
              {isFa ? 'نمایش در کارت صفحه اصلی' : 'Show on Today card'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {VITAMIN_CATALOG.map(vit => {
            const isChecked = activeVitamins.includes(vit.id)
            return (
              <label
                key={vit.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-purple-500/10 border-purple-500/30'
                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleVitamin(vit.id)}
                    className="accent-purple-500 w-4 h-4 rounded cursor-pointer"
                  />
                  <span className="text-[13px] font-bold text-[var(--label)]">{vit.title}</span>
                </div>
                <span className="text-[11px] text-[var(--label-3)]">{vit.dose}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Active Medical & Therapeutic Supplements Configuration */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <CardIcon name="sparkles" tone="purple" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
                {isFa ? 'مکمل‌های دارویی و سلامتی فعال' : 'Therapeutic Supplements'}
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)]">
                {isFa ? 'انتخاب مکمل‌های خواب، مفاصل، ایمنی و کنترل کورتیزول برای رهگیری روزانه' : 'Select medical & wellness supplements to monitor'}
              </p>
            </div>
          </div>

          {/* Toggle for Today Card Widget Visibility */}
          <label className="inline-flex items-center gap-2 cursor-pointer bg-[var(--surface-2)] border border-black/5 dark:border-white/5 px-2.5 py-1.5 rounded-xl shrink-0">
            <input
              type="checkbox"
              checked={showMedicalInTodayCard}
              onChange={toggleShowMedicalInCard}
              className="accent-indigo-500 w-4 h-4 rounded cursor-pointer"
            />
            <span className="text-[11.5px] font-bold text-[var(--label)] select-none">
              {isFa ? 'نمایش در کارت صفحه اصلی' : 'Show on Today card'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MEDICAL_SUPPLEMENTS_CATALOG.map(med => {
            const isChecked = activeMedicalSupplements.includes(med.id)
            return (
              <label
                key={med.id}
                className={`p-3 rounded-xl border flex flex-col justify-between gap-2 cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-purple-500/10 border-purple-500/30'
                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleMedicalSupplement(med.id)}
                      className="accent-purple-500 w-4 h-4 rounded cursor-pointer"
                    />
                    <span className="text-[13px] font-bold text-[var(--label)]">{med.title}</span>
                  </div>
                  <span className="text-[11px] font-mono text-purple-500 font-semibold">{med.dose}</span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[var(--label-3)] pt-1 border-t border-black/5 dark:border-white/5">
                  <span className="truncate">{med.desc}</span>
                  <span className="flex-none font-medium">{med.timing}</span>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      {/* Manage Food & Supplement Presets */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <CardIcon name="cup" tone="blue" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
                {isFa ? 'مدیریت پریست‌های ثبت سریع' : 'Manage Quick Presets'}
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)]">
                {isFa ? 'تعریف منابع پروتئینی و مکمل‌های اختصاصی شما' : 'Customize food & scoop items'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddPreset(v => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[12px] font-bold cursor-pointer transition-colors"
          >
            <Icon name={showAddPreset ? 'cross' : 'plus'} style={{ fontSize: 12 }} />
            <span>{showAddPreset ? (isFa ? 'بستن' : 'Close') : (isFa ? 'افزودن منبع' : 'New')}</span>
          </button>
        </div>

        {/* Add Preset Form */}
        {showAddPreset && (
          <form onSubmit={handleAddPreset} className="mb-4 p-4 rounded-xl bg-[var(--surface-2)] border border-amber-500/20 flex flex-col gap-3">
            <span className="text-[13px] font-bold text-[var(--label)]">
              {isFa ? 'تعریف منبع غذایی جدید:' : 'Add new source:'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  {isFa ? 'نام آیتم (مثال: شیک سفارشی)' : 'Item name'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder={isFa ? 'ماست یونانی ۲۰۰ گرم' : 'Greek yogurt 200g'}
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  {isFa ? 'پروتئین (گرم)' : 'Protein (g)'}
                </label>
                <input
                  type="number"
                  step="any"
                  value={newProtein}
                  onChange={e => setNewProtein(e.target.value)}
                  placeholder="20"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--label-2)] mb-1">
                  {isFa ? 'کراتین (گرم)' : 'Creatine (g)'}
                </label>
                <input
                  type="number"
                  step="any"
                  value={newCreatine}
                  onChange={e => setNewCreatine(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-1">
              <button
                type="button"
                onClick={() => setShowAddPreset(false)}
                className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--label-2)]"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-bold text-[12px] shadow-xs cursor-pointer"
              >
                {isFa ? 'ذخیره منبع جدید' : 'Save preset'}
              </button>
            </div>
          </form>
        )}

        {/* Existing Presets List */}
        <div className="flex flex-col divide-y divide-black/5 dark:divide-white/5">
          {presets.map(p => (
            <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[13px] font-bold text-[var(--label)]">{p.title}</p>
                <p className="m-0 text-[11px] text-[var(--label-2)]">
                  {p.proteinGrams > 0 && `${toPersianDigits(p.proteinGrams)} ${isFa ? 'گرم پروتئین' : 'g protein'}`}
                  {p.proteinGrams > 0 && p.creatineGrams > 0 && ' • '}
                  {p.creatineGrams > 0 && `${toPersianDigits(p.creatineGrams)} ${isFa ? 'گرم کراتین' : 'g creatine'}`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDeletePreset(p.id)}
                className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer"
                title={isFa ? 'حذف این منبع' : 'Delete'}
              >
                <Icon name="trash" style={{ fontSize: 13 }} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex justify-end">
          <button
            type="button"
            onClick={handleResetPresets}
            className="text-[11px] text-[var(--label-3)] hover:text-amber-500 underline cursor-pointer"
          >
            {isFa ? 'بازنشانی پریست‌ها به گزینه‌های اولیه سیستم' : 'Reset to defaults'}
          </button>
        </div>
      </div>
    </div>
  )
}
