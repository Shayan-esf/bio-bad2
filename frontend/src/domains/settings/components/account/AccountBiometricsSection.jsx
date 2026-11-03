import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BLOOD_TYPES, calculateBMI } from '@shared/lib/profile/profile-model.js'

export default function AccountBiometricsSection({
  heightCm,
  setHeightCm,
  weightKg,
  setWeightKg,
  targetWeightKg,
  setTargetWeightKg,
  bloodType,
  setBloodType,
  measurements,
  setMeasurements,
  isFa = true,
  onFieldChange,
}) {
  const [showMeasurements, setShowMeasurements] = useState(false)
  const bmiInfo = calculateBMI(heightCm, weightKg)

  const handleMeasurementChange = (key, val) => {
    const next = { ...measurements, [key]: val ? Number(val) : null }
    setMeasurements(next)
    onFieldChange('bodyMeasurements', next)
  }

  const measurementFields = [
    { key: 'chest', labelFa: 'دور سینه', placeholder: '95' },
    { key: 'waist', labelFa: 'دور کمر', placeholder: '80' },
    { key: 'hips', labelFa: 'دور باسن', placeholder: '98' },
    { key: 'armLeft', labelFa: 'دور بازو', placeholder: '36' },
    { key: 'thighLeft', labelFa: 'دور ران', placeholder: '56' },
    { key: 'neck', labelFa: 'دور گردن', placeholder: '38' },
    { key: 'calf', labelFa: 'دور ساق', placeholder: '37' },
  ]

  return (
    <div>
      <div className="text-[11.5px] font-extrabold text-[var(--label-3)] mb-2 px-1 flex items-center justify-between">
        <span>{isFa ? 'مشخصات بدنی، بیومتریک و ابعاد' : 'Physical & Physiological Metrics'}</span>
      </div>
      <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
        {/* Height */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="ruler" style={{ fontSize: 16, color: '#0284C7' }} />
            <div>
              <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'قد' : 'Height'}</div>
              <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'برای محاسبه BMI و کالری پایه' : 'For BMI & BMR'}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="50"
              max="250"
              placeholder="175"
              value={heightCm}
              onChange={e => {
                setHeightCm(e.target.value)
                onFieldChange('heightCm', Number(e.target.value) || null)
              }}
              className="w-16 text-center text-[13.5px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-1 border border-black/5 dark:border-white/5"
            />
            <span className="text-[11px] font-bold text-[var(--label-3)]">cm</span>
          </div>
        </div>

        {/* Current Weight */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="scale" style={{ fontSize: 16, color: '#0284C7' }} />
            <div>
              <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'وزن کنونی' : 'Current Weight'}</div>
              <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'محاسبه پروتئین و آب مصرفی' : 'For Protein & Hydration'}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="30"
              max="250"
              placeholder="70"
              value={weightKg}
              onChange={e => {
                setWeightKg(e.target.value)
                onFieldChange('weightKg', Number(e.target.value) || null)
              }}
              className="w-16 text-center text-[13.5px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-1 border border-black/5 dark:border-white/5"
            />
            <span className="text-[11px] font-bold text-[var(--label-3)]">kg</span>
          </div>
        </div>

        {/* Target Weight */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="target" style={{ fontSize: 16, color: '#10B981' }} />
            <div>
              <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'وزن هدف' : 'Target Weight'}</div>
              <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'نقطه هدف تناسب اندام' : 'Goal Bodyweight'}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="30"
              max="250"
              placeholder="75"
              value={targetWeightKg}
              onChange={e => {
                setTargetWeightKg(e.target.value)
                onFieldChange('targetWeightKg', Number(e.target.value) || null)
              }}
              className="w-16 text-center text-[13.5px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-1 border border-black/5 dark:border-white/5"
            />
            <span className="text-[11px] font-bold text-[var(--label-3)]">kg</span>
          </div>
        </div>

        {/* Blood Type */}
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon name="drop" style={{ fontSize: 16, color: '#EF4444' }} />
            <div>
              <div className="text-[12.5px] font-bold text-[var(--label)]">{isFa ? 'گروه خونی' : 'Blood Type'}</div>
              <div className="text-[10px] text-[var(--label-3)]">{isFa ? 'در کارت اضطراری سلامت' : 'In Emergency Card'}</div>
            </div>
          </div>
          <select
            value={bloodType}
            onChange={e => {
              setBloodType(e.target.value)
              onFieldChange('bloodType', e.target.value)
            }}
            className="bg-[var(--surface-2)] text-[var(--label)] text-[12px] font-black rounded-xl px-2.5 py-1 border border-black/5 dark:border-white/5 cursor-pointer"
          >
            <option value="">{isFa ? 'انتخاب کنید' : 'Select'}</option>
            {BLOOD_TYPES.map(bt => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </select>
        </div>

        {/* Live Calculated BMI Row */}
        <div className="p-3.5 flex items-center justify-between gap-3 bg-[var(--surface-2)]/30">
          <div className="flex items-center gap-2.5">
            <Icon name="chart" style={{ fontSize: 16, color: bmiInfo.color }} />
            <div>
              <div className="text-[12.5px] font-extrabold text-[var(--label)]">
                {isFa ? 'شاخص توده بدنی (BMI)' : 'Body Mass Index'}
              </div>
              <div className="text-[10.5px] font-bold mt-0.5" style={{ color: bmiInfo.color }}>
                {isFa ? bmiInfo.labelFa : bmiInfo.labelEn}
              </div>
            </div>
          </div>
          <div className="text-[16px] font-black" style={{ color: bmiInfo.color }}>
            {toPersianDigits(bmiInfo.bmi)}
          </div>
        </div>

        {/* Body Measurements Accordion Row */}
        <div className="p-3.5 bg-[var(--surface-card)]">
          <button
            type="button"
            onClick={() => setShowMeasurements(prev => !prev)}
            className="w-full flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Icon name="layers" style={{ fontSize: 16, color: '#8B5CF6' }} />
              <div className="text-start">
                <div className="text-[12.5px] font-bold text-[var(--label)]">
                  {isFa ? 'سایزگیری و ابعاد بدن (سانتی‌متر)' : 'Body Circumferences (cm)'}
                </div>
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa ? 'دور سینه، کمر، باسن، بازو و ران' : 'Chest, waist, hips, arms, thighs'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[#0284C7] text-[11.5px] font-extrabold">
              <span>{showMeasurements ? (isFa ? 'بستن ابعاد' : 'Close') : (isFa ? 'ویرایش ابعاد' : 'Edit')}</span>
              <Icon name={showMeasurements ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
            </div>
          </button>

          {showMeasurements && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-3 mt-2.5 border-t border-black/5 dark:border-white/5">
              {measurementFields.map(f => (
                <div key={f.key} className="p-2 rounded-xl bg-[var(--surface-2)]/60 flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{f.labelFa}</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="10"
                      max="200"
                      placeholder={f.placeholder}
                      value={measurements[f.key] || ''}
                      onChange={e => handleMeasurementChange(f.key, e.target.value)}
                      className="w-13 text-center text-[12px] font-bold bg-[var(--surface-card)] text-[var(--label)] rounded-lg py-0.5 border border-black/5 dark:border-white/5"
                    />
                    <span className="text-[9.5px] text-[var(--label-3)] font-mono">cm</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
