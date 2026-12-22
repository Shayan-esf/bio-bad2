import React from 'react'
import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PANEL, INPUT, PRIMARY, SECONDARY } from './Glp1SettingsWidgets.jsx'

const fa = toPersianDigits

export default function Glp1DailyNeedsSection({
  waterInput, setWaterInput, onSaveHydrationGoal, isManualWater, onResetHydrationGoal,
  proteinInput, setProteinInput, onSaveProteinGoal, recommendedProtein,
  startWeightInput, setStartWeightInput, targetWeightInput, setTargetWeightInput, onSaveWeightTargets,
  fiberInput, setFiberInput, strengthInput, setStrengthInput, saveProtocol, toast,
}) {
  return (
      <section className={PANEL} aria-label="نیازهای روزانه مشترک">
        <header className="flex items-start gap-2.5">
          <CardIcon name="drop" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">نیازهای روزانه و اهداف مشترک</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              همگام با بخش‌های آب‌رسانی، تغذیه، وزن و تمرین کل اپلیکیشن
            </p>
          </div>
        </header>

        {/* Water Goal */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="glp1-water-goal" className="text-xs font-extrabold text-(--label)">
              هدف آب روزانه (میلی‌لیتر)
            </label>
            <Link to="/hydration" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              تنظیمات کامل آب‌رسانی
            </Link>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="glp1-water-goal"
              type="number"
              min={1000}
              max={8000}
              step={100}
              inputMode="numeric"
              value={waterInput}
              onChange={event => setWaterInput(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={PRIMARY}
              onClick={() => onSaveHydrationGoal(Number(waterInput))}
              disabled={!Number(waterInput) || Number(waterInput) < 1000}
            >
              ذخیره
            </button>
          </div>
          {isManualWater && (
            <button
              type="button"
              onClick={onResetHydrationGoal}
              className="mt-2 text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300"
            >
              بازگشت به محاسبه هوشمند بر اساس وزن و تمرین
            </button>
          )}
        </div>

        {/* Protein Goal */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="glp1-protein-goal" className="text-xs font-extrabold text-(--label)">
              هدف پروتئین روزانه (گرم)
            </label>
            <Link to="/nutrition" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              تنظیمات کامل تغذیه
            </Link>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="glp1-protein-goal"
              type="number"
              min={40}
              max={350}
              step={5}
              inputMode="numeric"
              value={proteinInput}
              onChange={event => setProteinInput(event.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <button
              type="button"
              className={PRIMARY}
              onClick={() => onSaveProteinGoal(Number(proteinInput))}
              disabled={!Number(proteinInput) || Number(proteinInput) < 40}
            >
              ذخیره
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setProteinInput(String(recommendedProtein.minGrams))
              onSaveProteinGoal(recommendedProtein.minGrams)
            }}
            className="mt-2 text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300"
          >
            پیشنهاد محافظت عضلانی GLP-1: {fa(recommendedProtein.minGrams)} گرم در روز
          </button>
        </div>

        {/* Weight Start & Target (Synced with S.goals.targetWeight) */}
        <div className="rounded-2xl bg-(--surface-2) p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-(--label)">وزن شروع و وزن هدف دوره (کیلوگرم)</span>
            <Link to="/weight-trend" className="text-[11px] font-bold text-blue-700 hover:underline dark:text-blue-300">
              گزارش وزن
            </Link>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              min={30}
              max={250}
              step={0.1}
              inputMode="decimal"
              aria-label="وزن شروع دوره"
              placeholder="وزن شروع"
              value={startWeightInput}
              onChange={event => setStartWeightInput(event.target.value)}
              className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
            <input
              type="number"
              min={30}
              max={250}
              step={0.1}
              inputMode="decimal"
              aria-label="وزن هدف دوره"
              placeholder="وزن هدف"
              value={targetWeightInput}
              onChange={event => setTargetWeightInput(event.target.value)}
              className="min-h-11 rounded-xl border border-(--sep) bg-(--surface-card) px-3 text-xs font-bold text-(--label)"
            />
          </div>
          <button
            type="button"
            className={PRIMARY + ' mt-2 w-full'}
            onClick={() => onSaveWeightTargets(Number(startWeightInput) || null, Number(targetWeightInput) || null)}
          >
            ذخیره وزن شروع و هدف
          </button>
        </div>

        {/* Fiber & Weekly Strength Goals */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-(--surface-2) p-3">
            <label htmlFor="glp1-fiber-goal" className="block text-[11px] font-extrabold text-(--label)">هدف فیبر روزانه (گرم)</label>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                id="glp1-fiber-goal"
                type="number"
                min={10}
                max={70}
                value={fiberInput}
                onChange={event => setFiberInput(event.target.value)}
                className="min-h-10 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-2 text-xs font-bold text-(--label)"
              />
              <button
                type="button"
                className="min-h-10 shrink-0 rounded-xl bg-blue-700 px-2.5 text-[11px] font-bold text-white"
                onClick={() => saveProtocol({ dailyFiberGoalG: Math.max(10, Math.round(Number(fiberInput) || 25)) })}
              >
                ثبت
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-(--surface-2) p-3">
            <label htmlFor="glp1-strength-goal" className="block text-[11px] font-extrabold text-(--label)">تمرین مقاومتی هفتگی</label>
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                id="glp1-strength-goal"
                type="number"
                min={1}
                max={7}
                value={strengthInput}
                onChange={event => setStrengthInput(event.target.value)}
                className="min-h-10 w-full rounded-xl border border-(--sep) bg-(--surface-card) px-2 text-xs font-bold text-(--label)"
              />
              <button
                type="button"
                className="min-h-10 shrink-0 rounded-xl bg-blue-700 px-2.5 text-[11px] font-bold text-white"
                onClick={() => saveProtocol({ weeklyStrengthGoal: Math.max(1, Math.min(7, Math.round(Number(strengthInput) || 3))) })}
              >
                ثبت
              </button>
            </div>
          </div>
        </div>
      </section>
  )
}
