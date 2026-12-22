import React from 'react'
import { motion } from 'framer-motion'
import {
  HealthConditionsSelector,
  MedicationsSelector,
  FoodAllergiesSelector,
  DrugAllergiesSelector,
} from '@domains/settings/index.js'

export default function QuestionnaireStepHealth({
  medicalConditions = [],
  setMedicalConditions,
  medicalConditionsOther = '',
  setMedicalConditionsOther,
  medications = [],
  setMedications,
  medicationsOther = '',
  setMedicationsOther,
  foodAllergies = [],
  setFoodAllergies,
  foodAllergiesOther = '',
  setFoodAllergiesOther,
  foodAllergySeverity = {},
  setFoodAllergySeverity,
  drugAllergies = [],
  setDrugAllergies,
  drugAllergiesOther = '',
  setDrugAllergiesOther,
}) {
  return (
    <motion.div
      key="step-4-health"
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      <div>
        <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
          وضعیت سلامت و داروها
        </h1>
        <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
          برای تطبیق دقیق برنامه تمرینی و تغذیه با شرایط بدنی شما، سوابق سلامت خود را مشخص کنید.
        </p>
      </div>

      {/* 1. Health Conditions Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <HealthConditionsSelector
          selected={medicalConditions}
          onChange={setMedicalConditions}
          otherText={medicalConditionsOther}
          onOtherTextChange={setMedicalConditionsOther}
          title="وضعیت سلامت"
          subtitle="موارد مرتبط را انتخاب کنید."
        />
      </div>

      {/* 2. Medications Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <MedicationsSelector
          selected={medications}
          onChange={setMedications}
          otherText={medicationsOther}
          onOtherTextChange={setMedicationsOther}
          title="داروها"
          subtitle="داروهای مصرفی خود را انتخاب کنید."
        />
      </div>

      {/* 3. Food Allergies Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <FoodAllergiesSelector
          selected={foodAllergies}
          onChange={setFoodAllergies}
          otherText={foodAllergiesOther}
          onOtherTextChange={setFoodAllergiesOther}
          severityMap={foodAllergySeverity}
          onSeverityChange={setFoodAllergySeverity}
        />
      </div>

      {/* 4. Drug Allergies Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <DrugAllergiesSelector
          selected={drugAllergies}
          onChange={setDrugAllergies}
          otherText={drugAllergiesOther}
          onOtherTextChange={setDrugAllergiesOther}
        />
      </div>
    </motion.div>
  )
}
