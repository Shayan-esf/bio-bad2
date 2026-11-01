// The starter routines the trial engine picks from, as [key, name, emoji, [[exerciseId, sets, reps]]].
// Pure catalogue data with no store and no profile in sight - trial-plan.js reads it to build a plan.

// Persian day codes: 6: شنبه, 0: یکشنبه, 1: دوشنبه, 2: سه‌شنبه, 3: چهارشنبه, 4: پنج‌شنبه, 5: جمعه
export const PERSIAN_WEEK_DAYS = {
  SATURDAY: 6,
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
}

// Lightweight trial catalog definition
// Routine format: [key, nameFa, emoji, [[exerciseId, sets, reps], ...]]
export const TRIAL_FULL_BODY = [
  [
    'trial-fb-1',
    'فول‌بادی آزمایشی ۱ (پایه و سینه)',
    'figureStrength',
    [
      ['0025', 3, 10], // Barbell Bench Press (یا جایگزین دمبل)
      ['0043', 3, 10], // Barbell Squat (یا گابلت اسکوات)
      ['1323', 3, 10], // Seated Cable Row (یا زیربغل دمبل)
      ['0334', 2, 12], // Dumbbell Lateral Raise
      ['0586', 2, 12], // Cable Triceps Pushdown
    ],
  ],
  [
    'trial-fb-2',
    'فول‌بادی آزمایشی ۲ (تمرکزی و پشت)',
    'barbell',
    [
      ['2330', 3, 8],  // Pull-up / Lat Pulldown
      ['0047', 3, 10], // Incline Press
      ['0739', 3, 10], // Leg Press
      ['0241', 2, 12], // Dumbbell Biceps Curl
      ['0605', 3, 15], // Calf Raise
    ],
  ],
  [
    'trial-fb-3',
    'فول‌بادی آزمایشی ۳ (تکمیلی و فرم بدنی)',
    'legs',
    [
      ['0085', 3, 8],  // Deadlift (یا رومانیایی دمبل)
      ['0426', 3, 10], // Overhead Press
      ['0027', 3, 10], // Bent Over Row
      ['0585', 2, 10], // Dips / Pushups
      ['0313', 2, 12], // Face Pull
    ],
  ],
]

export const TRIAL_UPPER_LOWER = [
  [
    'trial-ul-upper-1',
    'بالاتنه آزمایشی ۱ (قدرتی و ساختاری)',
    'barbell',
    [
      ['0025', 3, 8],  // Bench Press
      ['2330', 3, 10], // Pull-up / Lat Pulldown
      ['0426', 3, 10], // Overhead Press
      ['0031', 2, 12], // Biceps Curl
      ['0586', 2, 12], // Triceps Pushdown
    ],
  ],
  [
    'trial-ul-lower-1',
    'پایین‌تنه آزمایشی ۱ (چهارسر و باسن)',
    'legs',
    [
      ['0043', 3, 10], // Squat
      ['0739', 3, 10], // Leg Press
      ['0586', 3, 12], // Leg Extension / Hamstring
      ['0605', 3, 15], // Calf Raise
    ],
  ],
  [
    'trial-ul-upper-2',
    'بالاتنه آزمایشی ۲ (حجم و تفکیک عضلانی)',
    'barbell',
    [
      ['0047', 3, 10], // Incline Bench Press
      ['1323', 3, 10], // Cable Seated Row
      ['0334', 3, 12], // Lateral Raise
      ['0241', 2, 12], // Dumbbell Curl
      ['0585', 2, 10], // Dips
    ],
  ],
  [
    'trial-ul-lower-2',
    'پایین‌تنه آزمایشی ۲ (زنجیره خلفی و همسترینگ)',
    'legs',
    [
      ['0085', 3, 8],  // Deadlift / RDL
      ['0043', 3, 10], // Goblet Squat / Lunge
      ['0605', 3, 15], // Standing Calf Raise
    ],
  ],
]

export const TRIAL_PPL = [
  [
    'trial-ppl-push',
    'فشاری آزمایشی (سینه، سرشانه و پشت‌بازو)',
    'barbell',
    [
      ['0025', 3, 10], // Bench Press
      ['0047', 3, 10], // Incline Press
      ['0426', 3, 10], // Shoulder Press
      ['0334', 3, 12], // Lateral Raise
      ['0586', 2, 12], // Triceps Extension
    ],
  ],
  [
    'trial-ppl-pull',
    'کششی آزمایشی (پشت، زیربغل و جلوبازو)',
    'pullup',
    [
      ['2330', 3, 8],  // Pullup / Lat Pulldown
      ['1323', 3, 10], // Seated Row
      ['0027', 3, 10], // Barbell/DB Row
      ['0313', 2, 12], // Face Pull
      ['0241', 2, 12], // Biceps Curl
    ],
  ],
  [
    'trial-ppl-legs',
    'پا آزمایشی (چهارسر، همسترینگ و ساق)',
    'legs',
    [
      ['0043', 3, 10], // Squat
      ['0739', 3, 10], // Leg Press
      ['0085', 3, 8],  // Romanian Deadlift
      ['0605', 3, 15], // Calf Raise
    ],
  ],
]

// 6-day Classic Arnold Split
export const TRIAL_ARNOLD_SPLIT = [
  [
    'trial-arnold-chest-back',
    'سینه و پشت (سوپرست آنتاگونیست)',
    'barbell',
    [
      ['0025', 4, 10], // Bench Press
      ['2330', 4, 10], // Pullup
      ['0047', 3, 10], // Incline Bench Press
      ['0027', 3, 10], // Bent Over Row
      ['0308', 3, 12], // Dumbbell Fly
    ],
  ],
  [
    'trial-arnold-shoulders-arms',
    'سرشانه و دست (بازو و تفکیک)',
    'arm',
    [
      ['0426', 4, 10], // Overhead Press
      ['0334', 4, 12], // Lateral Raise
      ['0031', 3, 10], // Barbell Biceps Curl
      ['0586', 3, 12], // Triceps Pushdown
      ['0319', 3, 12], // Hammer Curl
    ],
  ],
  [
    'trial-arnold-legs',
    'پا و میان‌تنه (چهارسر و شکم)',
    'legs',
    [
      ['0043', 4, 10], // Squat
      ['0739', 4, 10], // Leg Press
      ['0085', 3, 10], // Romanian Deadlift
      ['0605', 4, 15], // Calf Raise
      ['0274', 3, 20], // Crunches
    ],
  ],
]

// Home Dumbbell-only routines
export const TRIAL_HOME_DUMBBELL = [
  [
    'trial-home-push-upper',
    'بالاتنه خانگی (دمبل و وزن بدن)',
    'dumbbell',
    [
      ['0289', 3, 10], // Dumbbell Floor/Bench Press
      ['0293', 3, 10], // Dumbbell Row
      ['0405', 3, 10], // Dumbbell Shoulder Press
      ['0334', 3, 12], // Dumbbell Lateral Raise
      ['0241', 2, 12], // Dumbbell Biceps Curl
      ['0662', 2, 15], // Push-ups
    ],
  ],
  [
    'trial-home-lower-core',
    'پایین‌تنه و شکم خانگی (دمبل)',
    'legs',
    [
      ['0810', 3, 12], // Goblet Squat
      ['0385', 3, 10], // Dumbbell Romanian Deadlift
      ['0336', 3, 10], // Dumbbell Lunge
      ['0749', 3, 15], // Dumbbell Calf Raise
      ['0648', 3, 45], // Plank
    ],
  ],
  [
    'trial-home-fullbody',
    'فول‌بادی چربی‌سوزی خانگی (دمبل)',
    'figureStrength',
    [
      ['0810', 3, 10], // Goblet Squat
      ['0289', 3, 10], // Dumbbell Press
      ['0293', 3, 10], // One-Arm Row
      ['0314', 3, 10], // Incline DB Press
      ['0379', 2, 12], // DB Overhead Triceps
    ],
  ],
]

// Calisthenics & Bodyweight-only routines
export const TRIAL_CALISTHENICS_BODYWEIGHT = [
  [
    'trial-cali-push',
    'فشاری کالیستنیکس (شنا و دیپ)',
    'arm',
    [
      ['0662', 4, 12], // Push-up
      ['0585', 3, 10], // Dips
      ['wm17', 3, 15], // Mountain Climbers
      ['0648', 3, 45], // Plank
    ],
  ],
  [
    'trial-cali-pull',
    'کششی کالیستنیکس (بارفیکس و موبیلیتی)',
    'pullup',
    [
      ['2330', 4, 8],  // Pull-up / Chin-up
      ['0499', 3, 10], // Inverted Row
      ['wm04', 3, 10], // Scapular Retraction
      ['wm01', 3, 12], // Arm Circles
    ],
  ],
  [
    'trial-cali-legs-core',
    'پا و میان‌تنه وزن بدن (اسکوات و لانج)',
    'legs',
    [
      ['0043', 4, 15], // Bodyweight Squats
      ['0336', 3, 12], // Walking Lunges
      ['0605', 4, 20], // Single-leg Calf Raise
      ['0274', 3, 20], // Crunches
      ['0648', 3, 60], // Plank Hold
    ],
  ],
]

// 5x5 Base Strength Program
export const TRIAL_STRENGTH_5X5 = [
  [
    'trial-str-a',
    'قدرت پایه الف (اسکوات، پرس سینه، زیربغل)',
    'barbell',
    [
      ['0043', 5, 5], // Barbell Squat
      ['0025', 5, 5], // Barbell Bench Press
      ['0027', 5, 5], // Barbell Bent Over Row
    ],
  ],
  [
    'trial-str-b',
    'قدرت پایه ب (ددلیفت، پرس سرشانه، بارفیکس)',
    'barbell',
    [
      ['0085', 3, 5], // Deadlift
      ['0426', 5, 5], // Overhead Press
      ['2330', 4, 6], // Weighted / Strict Pull-up
    ],
  ],
]

// Joint-Friendly (Knee & Lower Back Safe) Program
export const TRIAL_JOINT_FRIENDLY = [
  [
    'trial-joint-upper',
    'بالاتنه محافظ مفاصل (بدون فشار به شانه و ستون فقرات)',
    'figureStrength',
    [
      ['1323', 3, 12], // Cable Seated Row
      ['0289', 3, 10], // Neutral Grip Dumbbell Press
      ['0334', 3, 12], // Light DB Lateral Raise
      ['0241', 3, 12], // Incline Dumbbell Curl
      ['0586', 3, 15], // Rope Pushdown
    ],
  ],
  [
    'trial-joint-lower',
    'پایین‌تنه ایمن (بدون فشار به زانو و دیسک کمر)',
    'legs',
    [
      ['0739', 3, 12], // Leg Press
      ['0585', 3, 12], // Seated Leg Curl
      ['0605', 3, 15], // Calf Raise
      ['0648', 3, 30], // Isometric Plank
    ],
  ],
]

// Fat Loss & High Tempo Conditioning
export const TRIAL_FAT_LOSS_HIIT = [
  [
    'trial-fatloss-a',
    'چربی‌سوزی اینتروال بالاتنه و میان‌تنه',
    'flame',
    [
      ['0289', 3, 15], // Dumbbell Floor Press
      ['0293', 3, 15], // Dumbbell Row
      ['wm17', 3, 30], // Mountain Climbers
      ['wm15', 3, 40], // Jumping Jacks
      ['0648', 3, 40], // Plank
    ],
  ],
  [
    'trial-fatloss-b',
    'چربی‌سوزی اینتروال پایین‌تنه و هوازی',
    'figureRun',
    [
      ['0810', 3, 15], // Goblet Squat
      ['0336', 3, 12], // Walking Lunges
      ['wm16', 3, 30], // High Knees
      ['wm18', 3, 20], // Burpees
      ['0274', 3, 20], // Crunches
    ],
  ],
]

// Standard Persian gym week schedules
export const TRIAL_SCHEDULES = {
  // 2 or 3 days -> شنبه، دوشنبه، چهارشنبه
  fullBody3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fb-1' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-fb-2' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-fb-3' },
  ],
  // 2 days -> شنبه، سه‌شنبه
  fullBody2: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fb-1' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-fb-2' },
  ],
  // 4 days -> شنبه، یکشنبه، سه‌شنبه، چهارشنبه
  upperLower4: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-ul-upper-1' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-ul-lower-1' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-ul-upper-2' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-ul-lower-2' },
  ],
  // 5 days -> شنبه، یکشنبه، دوشنبه، چهارشنبه، پنج‌شنبه
  ppl5: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-ppl-push' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-ppl-pull' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-ppl-legs' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-ppl-push' },
    { day: PERSIAN_WEEK_DAYS.THURSDAY, routineKey: 'trial-ppl-pull' },
  ],
  // 6 days -> Arnold Split
  arnold6: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-arnold-chest-back' },
    { day: PERSIAN_WEEK_DAYS.SUNDAY, routineKey: 'trial-arnold-shoulders-arms' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-arnold-legs' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-arnold-chest-back' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-arnold-shoulders-arms' },
    { day: PERSIAN_WEEK_DAYS.THURSDAY, routineKey: 'trial-arnold-legs' },
  ],
  // Home 3 days
  home3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-home-push-upper' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-home-lower-core' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-home-fullbody' },
  ],
  // Calisthenics 3 days
  calisthenics3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-cali-push' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-cali-pull' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-cali-legs-core' },
  ],
  // 5x5 Strength 3 days
  strength3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-str-a' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-str-b' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-str-a' },
  ],
  // Joint Friendly 2 days
  jointFriendly2: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-joint-upper' },
    { day: PERSIAN_WEEK_DAYS.TUESDAY, routineKey: 'trial-joint-lower' },
  ],
  // Fat Loss HIIT 3 days
  fatLoss3: [
    { day: PERSIAN_WEEK_DAYS.SATURDAY, routineKey: 'trial-fatloss-a' },
    { day: PERSIAN_WEEK_DAYS.MONDAY, routineKey: 'trial-fatloss-b' },
    { day: PERSIAN_WEEK_DAYS.WEDNESDAY, routineKey: 'trial-fatloss-a' },
  ],
}
