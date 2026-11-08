export const DEFAULT_COACH_VENUES = [
  {
    id: 'main_hall',
    name: 'سالن اصلی و وزنه‌ها',
    shortName: 'سالن اصلی',
    icon: 'dumbbell',
    subtitle: 'جایگاه تمرینات قدرتی و هایپرتروفی',
  },
  {
    id: 'functional_box',
    name: 'باکس کراس‌فیت و فانکشنال',
    shortName: 'باکس فانکشنال',
    icon: 'sparkles',
    subtitle: 'تمرینات پرشدت، توان و استقامت',
  },
  {
    id: 'vip_studio',
    name: 'استودیو اختصاصی و VIP',
    shortName: 'استودیو VIP',
    icon: 'heart',
    subtitle: 'سانس‌های خصوصی، اصلاحی و پیلاتس',
  },
]

export const TIME_SLOTS = [
  { id: 't_06_07', start: '06:00', end: '07:00', startFa: '۰۶:۰۰', endFa: '۰۷:۰۰', period: 'morning' },
  { id: 't_07_08', start: '07:00', end: '08:00', startFa: '۰۷:۰۰', endFa: '۰۸:۰۰', period: 'morning' },
  { id: 't_08_09', start: '08:00', end: '09:00', startFa: '۰۸:۰۰', endFa: '۰۹:۰۰', period: 'morning' },
  { id: 't_09_10', start: '09:00', end: '10:00', startFa: '۰۹:۰۰', endFa: '۱۰:۰۰', period: 'morning' },
  { id: 't_10_11', start: '10:00', end: '11:00', startFa: '۱۰:۰۰', endFa: '۱۱:۰۰', period: 'morning' },
  { id: 't_16_17', start: '16:00', end: '17:00', startFa: '۱۶:۰۰', endFa: '۱۷:۰۰', period: 'evening' },
  { id: 't_17_18', start: '17:00', end: '18:00', startFa: '۱۷:۰۰', endFa: '۱۸:۰۰', period: 'evening' },
  { id: 't_18_19', start: '18:00', end: '19:00', startFa: '۱۸:۰۰', endFa: '۱۹:۰۰', period: 'evening' },
  { id: 't_19_20', start: '19:00', end: '20:00', startFa: '۱۹:۰۰', endFa: '۲۰:۰۰', period: 'evening' },
  { id: 't_20_21', start: '20:00', end: '21:00', startFa: '۲۰:۰۰', endFa: '۲۱:۰۰', period: 'night' },
]

export const DAY_GROUPS = [
  {
    id: 'even',
    label: 'روزهای زوج (ش/د/چ)',
    shortLabel: 'روزهای زوج',
    daysDesc: 'شنبه، دوشنبه، چهارشنبه',
    colorTone: 'emerald',
    dotClass: 'bg-emerald-400',
    headerText: 'روزهای زوج (ش/د/چ)',
    subHeader: 'عمومی و نیمه‌خصوصی',
  },
  {
    id: 'odd',
    label: 'روزهای فرد (یک/سه)',
    shortLabel: 'روزهای فرد',
    daysDesc: 'یکشنبه، سه‌شنبه',
    colorTone: 'sky',
    dotClass: 'bg-sky-400',
    headerText: 'روزهای فرد (یک/سه)',
    subHeader: 'عمومی و نیمه‌خصوصی',
  },
  {
    id: 'thu',
    label: 'پنج‌شنبه‌ها',
    shortLabel: 'پنج‌شنبه‌ها',
    daysDesc: 'پنج‌شنبه (سانس‌های آخر هفته)',
    badge: 'آخر هفته',
    colorTone: 'amber',
    dotClass: 'bg-amber-400',
    headerText: 'پنج‌شنبه‌ها',
    subHeader: 'ورکشاپ و رکوردگیری',
  },
]

/**
 * Builds schedule matrix exclusively for THIS coach.
 * Every class card belongs to this coach. No other coaches.
 */
export function buildCoachWeeklySchedule(coach = {}, existingClasses = []) {
  const coachName = coach?.name || 'مربی تخصصی'
  const coachAvatar = coach?.photoUrl || ''
  const category = coach?.category || 'crossfit'

  // Coach-specific discipline profiles
  const coachDisciplines = {
    crossfit: {
      public: 'کراس‌فیت و توان هوازی',
      semi: 'نیمه‌خصوصی کراس‌فیت و ژیمناستیک',
      vip: 'تمرین خصوصی ۱ به ۱ کراس‌فیت',
      tag: 'CROSSFIT',
      tagVip: 'VIP CROSSFIT',
    },
    bodybuilding: {
      public: 'بدنسازی و هایپرتروفی پیشرفته',
      semi: 'نیمه‌خصوصی هایپرتروفی عضلانی',
      vip: 'تمرین خصوصی ۱ به ۱ بدنسازی',
      tag: 'HYPERTROPHY',
      tagVip: 'VIP POWER',
    },
    corrective: {
      public: 'پیلاتس مات و اصلاح پاسچر',
      semi: 'نیمه‌خصوصی بیومکانیک و ستون فقرات',
      vip: 'تمرین خصوصی ۱ به ۱ حرکات اصلاحی',
      tag: 'PILATES',
      tagVip: 'CORRECTIVE',
    },
  }[category] || {
    public: 'تمرینات فانکشنال و بدنسازی',
    semi: 'سانس نیمه‌خصوصی تناسب اندام',
    vip: 'کوچینگ خصوصی ۱ به ۱',
    tag: 'FITNESS',
    tagVip: 'VIP COACHING',
  }

  // Pre-configured slots where THIS coach holds sessions
  // Each entry is [dayGroupId, slotId, type, venueId, boxNumber]
  const coachSlotDefinitions = [
    // روزهای زوج
    ['even', 't_07_08', 'public', 'main_hall', 'B1'],
    ['even', 't_08_09', 'semi_private', 'functional_box', 'B2'],
    ['even', 't_09_10', 'vip', 'vip_studio', 'VIP'],
    ['even', 't_17_18', 'public', 'functional_box', 'B1'],
    ['even', 't_18_19', 'semi_private', 'main_hall', 'B2'],
    ['even', 't_19_20', 'public', 'functional_box', 'B1'],

    // روزهای فرد
    ['odd', 't_06_07', 'semi_private', 'functional_box', 'B1'],
    ['odd', 't_08_09', 'public', 'main_hall', 'B1'],
    ['odd', 't_09_10', 'semi_private', 'vip_studio', 'VIP'],
    ['odd', 't_17_18', 'public', 'functional_box', 'B1'],
    ['odd', 't_18_19', 'semi_private', 'main_hall', 'B2'],

    // پنج‌شنبه‌ها (آخر هفته)
    ['thu', 't_08_09', 'public', 'main_hall', 'B1'],
    ['thu', 't_09_10', 'semi_private', 'functional_box', 'B2'],
    ['thu', 't_10_11', 'vip', 'vip_studio', 'VIP'],
    ['thu', 't_16_17', 'public', 'functional_box', 'B1'],
  ]

  const scheduleByCell = {}

  DEFAULT_COACH_VENUES.forEach(venue => {
    DAY_GROUPS.forEach(dayGroup => {
      TIME_SLOTS.forEach(slot => {
        const cellKey = `${venue.id}_${dayGroup.id}_${slot.id}`

        // Find if this coach has a configured class for this slot & day
        const matchedDef = coachSlotDefinitions.find(
          ([d, s, , v]) => d === dayGroup.id && s === slot.id && (v === venue.id || venue.id === 'main_hall')
        )

        if (matchedDef) {
          const [, , type, , box] = matchedDef
          const isSemi = type === 'semi_private'
          const isVip = type === 'vip'

          const title = isVip
            ? coachDisciplines.vip
            : isSemi
            ? coachDisciplines.semi
            : coachDisciplines.public

          const disciplineTag = isVip || isSemi ? coachDisciplines.tagVip : coachDisciplines.tag
          const capacity = isVip ? 1 : isSemi ? 6 : 14
          const booked = isVip ? 1 : isSemi ? 4 : 10

          const classItem = {
            id: `${cellKey}_c1`,
            box: box || 'B1',
            boxLabel: box === 'VIP' ? 'سالن VIP' : box === 'B2' ? 'باکس ۲' : 'باکس ۱',
            title: `${title} با ${coachName}`,
            discipline: disciplineTag,
            coachName: coachName,
            coachAvatar: coachAvatar,
            isPrimaryCoach: true,
            type: isVip ? 'semi_private' : type,
            typeLabel: isVip ? 'خصوصی ۱ به ۱' : isSemi ? 'نیمه‌خصوصی' : 'کلاس عمومی',
            capacity,
            booked,
            freeSeats: Math.max(0, capacity - booked),
            isFull: booked >= capacity,
            price: isVip
              ? (coach?.sessionPrice ? Math.round(coach.sessionPrice * 1.5) : 1800000)
              : isSemi
              ? (coach?.sessionPrice ? Math.round(coach.sessionPrice * 2.8) : 1600000)
              : (coach?.sessionPrice ? Math.round(coach.sessionPrice * 2) : 1200000),
            time: slot.start + ' تا ' + slot.end,
            days: dayGroup.daysDesc,
            branchName: venue.name,
          }

          scheduleByCell[cellKey] = [classItem]
        } else {
          // Empty slot for this coach: available for appointment/booking
          scheduleByCell[cellKey] = []
        }
      })
    })
  })

  // Overlay any real classes passed from gymClasses / inPersonClasses
  if (Array.isArray(existingClasses) && existingClasses.length > 0) {
    existingClasses.forEach(cls => {
      // If matching days/time can be determined, ensure it's in the schedule
      const title = cls.title || 'کلاس حضوری'
      const time = cls.time || '۰۸:۰۰ الی ۰۹:۳۰'
      const capacity = Number(cls.capacity) || 10
      const booked = Number(cls.booked) || 0

      // Put into first venue morning slot if needed
      const customKey = `main_hall_even_t_08_09`
      if (scheduleByCell[customKey]) {
        scheduleByCell[customKey][0] = {
          ...scheduleByCell[customKey][0],
          title: `${title} با ${coachName}`,
          capacity,
          booked,
          freeSeats: Math.max(0, capacity - booked),
          isFull: booked >= capacity,
          price: cls.price || scheduleByCell[customKey][0]?.price,
        }
      }
    })
  }

  return {
    branches: DEFAULT_COACH_VENUES,
    timeSlots: TIME_SLOTS,
    dayGroups: DAY_GROUPS,
    scheduleByCell,
  }
}
