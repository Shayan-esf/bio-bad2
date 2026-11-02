/**
 * Health Metric Interfaces & Data Contracts
 * Defines standard data shapes, physiological ranges, benchmarks, and data schemas
 * for Health Connect (Android) and Apple Health (iOS) card detail views.
 */

/**
 * Registry of all 11+ biometric metric cards and their capabilities/units/defaults.
 */
export const HEALTH_METRIC_DEFINITIONS = {
  steps: {
    key: 'steps',
    labelEn: 'Daily Steps & Mobility',
    labelFa: 'گام‌شمار و تحرک روزانه',
    unit: 'steps',
    tone: 'amber',
    icon: 'steps',
    appleHealthType: 'HKQuantityTypeIdentifierStepCount',
    healthConnectType: 'StepsRecord',
    capabilities: {
      hasIntradaySamples: false,
      hasDailyTotals: true,
      hasCadence: true,
      hasDistance: true
    },
    referenceRanges: {
      sedentary: [0, 4999],
      lowActive: [5000, 7499],
      moderatelyActive: [7500, 9999],
      active: [10000, 12499],
      highlyActive: [12500, Infinity]
    }
  },

  heartRate: {
    key: 'heart_rate',
    labelEn: 'Heart Rate & Cardio Vitals',
    labelFa: 'ضربان قلب و سلامت عروق',
    unit: 'bpm',
    tone: 'pink',
    icon: 'heart',
    appleHealthType: 'HKQuantityTypeIdentifierHeartRate',
    healthConnectType: 'HeartRateRecord',
    capabilities: {
      hasIntradaySamples: true,
      hasZones: true,
      hasRestingBpm: true,
      hasMinMax: true
    },
    zones: [
      { id: 'zone1', nameFa: 'گرم کردن', nameEn: 'Warmup', minPercent: 50, maxPercent: 60, minBpm: 90, maxBpm: 108 },
      { id: 'zone2', nameFa: 'چربی‌سوزی', nameEn: 'Fat Burn', minPercent: 60, maxPercent: 70, minBpm: 109, maxBpm: 126 },
      { id: 'zone3', nameFa: 'هوازی پایه', nameEn: 'Aerobic / Cardio', minPercent: 70, maxPercent: 80, minBpm: 127, maxBpm: 144 },
      { id: 'zone4', nameFa: 'آستانه بی‌هوازی', nameEn: 'Anaerobic Threshold', minPercent: 80, maxPercent: 90, minBpm: 145, maxBpm: 162 },
      { id: 'zone5', nameFa: 'بیشینه توان', nameEn: 'Peak / Neuromuscular', minPercent: 90, maxPercent: 100, minBpm: 163, maxBpm: 190 }
    ]
  },

  restingHeartRate: {
    key: 'resting_heart_rate',
    labelEn: 'Resting Heart Rate',
    labelFa: 'ضربان قلب در حال استراحت',
    unit: 'bpm',
    tone: 'rose',
    icon: 'heart',
    appleHealthType: 'HKQuantityTypeIdentifierRestingHeartRate',
    healthConnectType: 'RestingHeartRateRecord',
    capabilities: {
      hasDailyTotals: true,
      hasWeeklyTrend: true
    },
    referenceRanges: {
      athlete: [40, 55],
      optimal: [56, 68],
      normal: [69, 80],
      elevated: [81, Infinity]
    }
  },

  hrv: {
    key: 'hrv',
    labelEn: 'Heart Rate Variability (HRV)',
    labelFa: 'ریکاوری و نوسان‌پذیری ضربان قلب',
    unit: 'ms',
    tone: 'purple',
    icon: 'heart',
    appleHealthType: 'HKQuantityTypeIdentifierHeartRateVariabilitySDNN',
    healthConnectType: 'HeartRateVariabilityRmssdRecord',
    capabilities: {
      hasRollingBaseline: true,
      hasAutonomicRecoveryScore: true
    },
    statusThresholds: {
      fatigued: 0.75, // < 75% of 7-day baseline
      recovering: 0.90, // 75-90% of baseline
      optimal: 1.0 // >= 90% of baseline
    }
  },

  sleep: {
    key: 'sleep',
    labelEn: 'Sleep Architecture & Stages',
    labelFa: 'معماری و فازهای خواب شبانه',
    unit: 'minutes',
    tone: 'blue',
    icon: 'moon',
    appleHealthType: 'HKCategoryTypeIdentifierSleepAnalysis',
    healthConnectType: 'SleepSessionRecord',
    capabilities: {
      hasSleepStages: true,
      hasDeepRemLightAwake: true,
      hasSleepEfficiency: true,
      hasHypnogramTimeline: true
    },
    optimalStagePercentages: {
      deep: { min: 15, max: 25 },
      rem: { min: 20, max: 25 },
      light: { min: 45, max: 55 },
      awake: { min: 0, max: 10 }
    }
  },

  calories: {
    key: 'calories',
    labelEn: 'Active & Basal Energy Burn',
    labelFa: 'مصرف انرژی و کالری‌سوزی',
    unit: 'kcal',
    tone: 'orange',
    icon: 'flame',
    appleHealthType: 'HKQuantityTypeIdentifierActiveEnergyBurned',
    healthConnectType: 'ActiveCaloriesBurnedRecord',
    capabilities: {
      hasActiveVsBasal: true,
      hasDailyTotals: true,
      hasExpenditureVsIntake: true
    }
  },

  bloodOxygen: {
    key: 'blood_oxygen',
    labelEn: 'Blood Oxygen (SpO2)',
    labelFa: 'سطح اشباع اکسیژن خون',
    unit: '%',
    tone: 'cyan',
    icon: 'drop',
    appleHealthType: 'HKQuantityTypeIdentifierOxygenSaturation',
    healthConnectType: 'OxygenSaturationRecord',
    capabilities: {
      hasDailyAverage: true,
      hasNocturnalMin: true,
      hasDesaturationEvents: true
    },
    clinicalClassification: {
      optimal: [95, 100],
      acceptable: [90, 94],
      lowHypoxemia: [0, 89]
    }
  },

  bloodPressure: {
    key: 'blood_pressure',
    labelEn: 'Blood Pressure & Arterial Health',
    labelFa: 'فشار خون و سلامت عروق',
    unit: 'mmHg',
    tone: 'indigo',
    icon: 'activity',
    appleHealthType: 'HKCorrelationTypeIdentifierBloodPressure',
    healthConnectType: 'BloodPressureRecord',
    capabilities: {
      hasSystolicDiastolic: true,
      hasMeanArterialPressure: true,
      hasPulsePressure: true,
      hasAhaStaging: true
    },
    ahaClassification: {
      optimal: { systolic: [0, 119], diastolic: [0, 79] },
      elevated: { systolic: [120, 129], diastolic: [0, 79] },
      hypertensionStage1: { systolic: [130, 139], diastolic: [80, 89] },
      hypertensionStage2: { systolic: [140, Infinity], diastolic: [90, Infinity] }
    }
  },

  bodyComposition: {
    key: 'body_composition',
    labelEn: 'Body Composition & Bioimpedance',
    labelFa: 'ترکیب بدنی و آنتروپومتری',
    unit: 'kg',
    tone: 'mint',
    icon: 'scale',
    appleHealthType: 'HKQuantityTypeIdentifierBodyMass',
    healthConnectType: 'WeightRecord',
    capabilities: {
      hasWeight: true,
      hasBodyFatPercent: true,
      hasLeanMass: true,
      hasBoneMass: true,
      hasBmi: true
    }
  },

  skinTemperature: {
    key: 'skin_temperature',
    labelEn: 'Nightly Skin Temperature Variation',
    labelFa: 'تغییرات دمای شبانه پوست',
    unit: '°C',
    tone: 'peach',
    icon: 'thermometer',
    appleHealthType: 'HKQuantityTypeIdentifierAppleSleepingWristTemperature',
    healthConnectType: 'SkinTemperatureRecord',
    capabilities: {
      hasBaselineDelta: true,
      hasIllnessDetectionFlag: true
    },
    thresholds: {
      drop: -0.5,
      stable: [-0.5, 0.5],
      elevated: 0.5
    }
  },

  menstrualCycle: {
    key: 'menstrual_cycle',
    labelEn: "Women's Health & Cycle Phases",
    labelFa: 'سلامت زنان و فازهای چرخه فیزیولوژیک',
    unit: 'day',
    tone: 'pink',
    icon: 'flower',
    appleHealthType: 'HKCategoryTypeIdentifierMenstrualFlow',
    healthConnectType: 'MenstruationPeriodRecord',
    capabilities: {
      hasCycleDay: true,
      hasPhasePrediction: true,
      hasFlowIntensity: true,
      hasOvulationWindow: true
    },
    phases: ['menstrual', 'follicular', 'ovulation', 'luteal']
  },

  vo2Max: {
    key: 'vo2_max',
    labelEn: 'Cardio Fitness (VO2 Max)',
    labelFa: 'آمادگی قلبی‌عروقی و توان بیشینه هوازی',
    unit: 'mL/kg/min',
    tone: 'emerald',
    icon: 'activity',
    appleHealthType: 'HKQuantityTypeIdentifierVO2Max',
    healthConnectType: 'Vo2MaxRecord',
    capabilities: {
      hasScore: true,
      hasFitnessCategory: true
    }
  },

  bloodGlucose: {
    key: 'blood_glucose',
    labelEn: 'Blood Glucose Telemetry',
    labelFa: 'قند خون و کنترل متابولیک',
    unit: 'mg/dL',
    tone: 'teal',
    icon: 'drop',
    appleHealthType: 'HKQuantityTypeIdentifierBloodGlucose',
    healthConnectType: 'BloodGlucoseRecord',
    capabilities: {
      hasFastingVsPostprandial: true,
      hasMealRelation: true
    }
  }
}

/**
 * Validates whether a response from GET /api/health-metrics/records satisfies the detail page interface.
 */
export function validateMetricDetailResponse(res) {
  if (!res || typeof res !== 'object') return false
  if (!res.ok) return false
  if (!Array.isArray(res.records)) return false
  return true
}

/**
 * Returns formatted clinical classification for Blood Pressure.
 */
export function formatBloodPressureStaging(systolic, diastolic, isFa = false) {
  if (systolic == null || diastolic == null) return { stage: 'unknown', label: isFa ? 'نامشخص' : 'Unknown', tone: 'slate' }
  if (systolic >= 140 || diastolic >= 90) {
    return { stage: 'stage2', label: isFa ? 'فشار خون مرحله ۲' : 'Stage 2 Hypertension', tone: 'rose' }
  }
  if (systolic >= 130 || diastolic >= 80) {
    return { stage: 'stage1', label: isFa ? 'فشار خون مرحله ۱' : 'Stage 1 Hypertension', tone: 'amber' }
  }
  if (systolic >= 120 && diastolic < 80) {
    return { stage: 'elevated', label: isFa ? 'فشار خون افزایش‌یافته' : 'Elevated Blood Pressure', tone: 'yellow' }
  }
  if (systolic < 90 || diastolic < 60) {
    return { stage: 'low', label: isFa ? 'فشار خون پایین (هیپوتانسیون)' : 'Low Blood Pressure', tone: 'cyan' }
  }
  return { stage: 'optimal', label: isFa ? 'ایده‌آل و نرمال' : 'Optimal Normal', tone: 'emerald' }
}
