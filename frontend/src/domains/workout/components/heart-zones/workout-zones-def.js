/**
 * 5 Standard Heart Rate Zones (Karvonen / Astrand model)
 */
export const WORKOUT_ZONES_DEF = [
  {
    id: 'z1',
    key: 'warmup',
    nameFa: 'زون ۱: گرم‌کردن و ریکاوری',
    nameEn: 'Zone 1: Warm-up & Recovery',
    shortFa: 'گرم‌کردن',
    shortEn: 'Warm-up',
    rangeFa: 'کمتر از ۱۰۰ BPM',
    rangeEn: '< 100 BPM',
    color: '#06B6D4',
    bg: 'rgba(6, 182, 212, 0.12)',
    descFa: 'آمادگی اولیه قلبی-عروقی و ریکاوری فعال'
  },
  {
    id: 'z2',
    key: 'fatBurn',
    nameFa: 'زون ۲: چربی‌سوزی بهینه',
    nameEn: 'Zone 2: Optimal Fat Burn',
    shortFa: 'چربی‌سوزی',
    shortEn: 'Fat Burn',
    rangeFa: '۱۰۰ تا ۱۲۵ BPM',
    rangeEn: '100 - 125 BPM',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.12)',
    descFa: 'حداکثر اکسیداسیون اسیدهای چرب و تقویت میتوکندری'
  },
  {
    id: 'z3',
    key: 'cardio',
    nameFa: 'زون ۳: هوازی و استقامت',
    nameEn: 'Zone 3: Aerobic Cardio',
    shortFa: 'هوازی',
    shortEn: 'Aerobic',
    rangeFa: '۱۲۵ تا ۱۵۰ BPM',
    rangeEn: '125 - 150 BPM',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    descFa: 'بهبود راندمان تنفسی و توان پمپاژ خون'
  },
  {
    id: 'z4',
    key: 'anaerobic',
    nameFa: 'زون ۴: بی‌هوازی / آستانه لاکتات',
    nameEn: 'Zone 4: Anaerobic Threshold',
    shortFa: 'بی‌هوازی',
    shortEn: 'Anaerobic',
    rangeFa: '۱۵۰ تا ۱۷۰ BPM',
    rangeEn: '150 - 170 BPM',
    color: '#F97316',
    bg: 'rgba(249, 115, 22, 0.12)',
    descFa: 'افزایش آستانه تحمل لاکتات و توان عضلانی'
  },
  {
    id: 'z5',
    key: 'peak',
    nameFa: 'زون ۵: بیشینه و اوج فشار',
    nameEn: 'Zone 5: Peak Intensity',
    shortFa: 'بیشینه',
    shortEn: 'Peak',
    rangeFa: 'بیش از ۱۷۰ BPM',
    rangeEn: '> 170 BPM',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    descFa: 'حداکثر فشار سیستم قلبی و تمرینات پرشدت اینتروال'
  }
]
