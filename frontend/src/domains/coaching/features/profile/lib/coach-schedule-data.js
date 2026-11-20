import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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

export const ALL_STANDARD_TIME_SLOTS = [
  { id: 't_06_07', start: '06:00', end: '07:00', startFa: '۰۶:۰۰', endFa: '۰۷:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_07_08', start: '07:00', end: '08:00', startFa: '۰۷:۰۰', endFa: '۰۸:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_08_09', start: '08:00', end: '09:00', startFa: '۰۸:۰۰', endFa: '۰۹:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_09_10', start: '09:00', end: '10:00', startFa: '۰۹:۰۰', endFa: '۱۰:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_10_11', start: '10:00', end: '11:00', startFa: '۱۰:۰۰', endFa: '۱۱:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_11_12', start: '11:00', end: '12:00', startFa: '۱۱:۰۰', endFa: '۱۲:۰۰', period: 'noon', periodLabel: 'ظهر' },
  { id: 't_12_13', start: '12:00', end: '13:00', startFa: '۱۲:۰۰', endFa: '۱۳:۰۰', period: 'noon', periodLabel: 'ظهر' },
  { id: 't_13_14', start: '13:00', end: '14:00', startFa: '۱۳:۰۰', endFa: '۱۴:۰۰', period: 'afternoon', periodLabel: 'عصر' },
  { id: 't_14_15', start: '14:00', end: '15:00', startFa: '۱۴:۰۰', endFa: '۱۵:۰۰', period: 'afternoon', periodLabel: 'عصر' },
  { id: 't_15_16', start: '15:00', end: '16:00', startFa: '۱۵:۰۰', endFa: '۱۶:۰۰', period: 'afternoon', periodLabel: 'عصر' },
  { id: 't_16_17', start: '16:00', end: '17:00', startFa: '۱۶:۰۰', endFa: '۱۷:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_17_18', start: '17:00', end: '18:00', startFa: '۱۷:۰۰', endFa: '۱۸:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_18_19', start: '18:00', end: '19:00', startFa: '۱۸:۰۰', endFa: '۱۹:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_19_20', start: '19:00', end: '20:00', startFa: '۱۹:۰۰', endFa: '۲۰:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_20_21', start: '20:00', end: '21:00', startFa: '۲۰:۰۰', endFa: '۲۱:۰۰', period: 'night', periodLabel: 'شب' },
  { id: 't_21_22', start: '21:00', end: '22:00', startFa: '۲۱:۰۰', endFa: '۲۲:۰۰', period: 'night', periodLabel: 'شب' },
]

export const TIME_SLOTS = [
  { id: 't_06_07', start: '06:00', end: '07:00', startFa: '۰۶:۰۰', endFa: '۰۷:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_07_08', start: '07:00', end: '08:00', startFa: '۰۷:۰۰', endFa: '۰۸:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_08_09', start: '08:00', end: '09:00', startFa: '۰۸:۰۰', endFa: '۰۹:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_09_10', start: '09:00', end: '10:00', startFa: '۰۹:۰۰', endFa: '۱۰:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_10_11', start: '10:00', end: '11:00', startFa: '۱۰:۰۰', endFa: '۱۱:۰۰', period: 'morning', periodLabel: 'صبح' },
  { id: 't_16_17', start: '16:00', end: '17:00', startFa: '۱۶:۰۰', endFa: '۱۷:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_17_18', start: '17:00', end: '18:00', startFa: '۱۷:۰۰', endFa: '۱۸:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_18_19', start: '18:00', end: '19:00', startFa: '۱۸:۰۰', endFa: '۱۹:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_19_20', start: '19:00', end: '20:00', startFa: '۱۹:۰۰', endFa: '۲۰:۰۰', period: 'evening', periodLabel: 'عصر' },
  { id: 't_20_21', start: '20:00', end: '21:00', startFa: '۲۰:۰۰', endFa: '۲۱:۰۰', period: 'night', periodLabel: 'شب' },
]

export const ALL_DAY_GROUPS = [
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
  {
    id: 'fri',
    label: 'جمعه‌ها',
    shortLabel: 'جمعه‌ها',
    daysDesc: 'جمعه (سانس‌های ویژه و استراحت)',
    badge: 'تعطیلات',
    colorTone: 'rose',
    dotClass: 'bg-rose-400',
    headerText: 'جمعه‌ها',
    subHeader: 'سانس ویژه و استراحت',
  },
]

export const DAY_GROUPS = ALL_DAY_GROUPS.slice(0, 3)

export const PERSIAN_WEEK_DAYS = [
  { id: 'sat', name: 'شنبه', group: 'even', groupLabel: 'روزهای زوج' },
  { id: 'sun', name: 'یکشنبه', group: 'odd', groupLabel: 'روزهای فرد' },
  { id: 'mon', name: 'دوشنبه', group: 'even', groupLabel: 'روزهای زوج' },
  { id: 'tue', name: 'سه‌شنبه', group: 'odd', groupLabel: 'روزهای فرد' },
  { id: 'wed', name: 'چهارشنبه', group: 'even', groupLabel: 'روزهای زوج' },
  { id: 'thu', name: 'پنج‌شنبه', group: 'thu', groupLabel: 'آخر هفته' },
  { id: 'fri', name: 'جمعه', group: 'fri', groupLabel: 'تعطیلات' },
]

export const DEFAULT_DAILY_SCHEDULE = {
  sat: { active: true, start: '07:00', end: '21:00', hasBreak: true, breakStart: '13:00', breakEnd: '15:00' },
  sun: { active: true, start: '07:00', end: '21:00', hasBreak: true, breakStart: '13:00', breakEnd: '15:00' },
  mon: { active: true, start: '07:00', end: '21:00', hasBreak: true, breakStart: '13:00', breakEnd: '15:00' },
  tue: { active: true, start: '07:00', end: '21:00', hasBreak: true, breakStart: '13:00', breakEnd: '15:00' },
  wed: { active: true, start: '07:00', end: '21:00', hasBreak: true, breakStart: '13:00', breakEnd: '15:00' },
  thu: { active: true, start: '08:00', end: '18:00', hasBreak: false, breakStart: '13:00', breakEnd: '14:00' },
  fri: { active: false, start: '09:00', end: '14:00', hasBreak: false, breakStart: '', breakEnd: '' },
}

export const DEFAULT_BOOKING_RULES = {
  minNoticeHours: 12,
  autoConfirm: true,
  defaultPublicCapacity: 12,
  defaultSemiCapacity: 6,
  publicNote: '',
}

export const DEFAULT_SCHEDULE_SETTINGS = {
  startHour: '06:00',
  endHour: '21:00',
  shiftPreset: 'all', // 'all' | 'morning' | 'evening' | 'split' | 'custom'
  activeDayGroupIds: ['even', 'odd', 'thu'],
  hideEmptySlots: false,
  dailySchedule: DEFAULT_DAILY_SCHEDULE,
  bookingRules: DEFAULT_BOOKING_RULES,
  activeVenueIds: ['main_hall', 'functional_box', 'vip_studio'],
}

/**
 * Filter and resolve active time slots based on working hours settings + injected ad-hoc slots
 */
export function resolveActiveTimeSlots(settings = DEFAULT_SCHEDULE_SETTINGS, customSlots = []) {
  const { shiftPreset = 'all', startHour = '06:00', endHour = '21:00' } = settings

  let baseSlots = ALL_STANDARD_TIME_SLOTS

  if (shiftPreset === 'morning') {
    baseSlots = ALL_STANDARD_TIME_SLOTS.filter(s => s.start >= '06:00' && s.end <= '14:00')
  } else if (shiftPreset === 'evening') {
    baseSlots = ALL_STANDARD_TIME_SLOTS.filter(s => s.start >= '15:00' && s.end <= '22:00')
  } else if (shiftPreset === 'custom') {
    baseSlots = ALL_STANDARD_TIME_SLOTS.filter(s => s.start >= startHour && s.end <= endHour)
  } else {
    // 'all'
    baseSlots = ALL_STANDARD_TIME_SLOTS.filter(s => s.start >= startHour && s.start <= endHour)
  }

  // Ensure any custom ad-hoc slots with non-standard hours are dynamically merged into the slot timeline
  const slotMap = new Map()
  baseSlots.forEach(s => slotMap.set(s.id, { ...s }))

  if (Array.isArray(customSlots)) {
    customSlots.forEach(cs => {
      if (cs.slotId && !slotMap.has(cs.slotId)) {
        slotMap.set(cs.slotId, {
          id: cs.slotId,
          start: cs.start || '12:00',
          end: cs.end || '13:00',
          startFa: toPersianDigits(cs.start || '12:00'),
          endFa: toPersianDigits(cs.end || '13:00'),
          period: 'adhoc',
          periodLabel: 'خارج از برنامه',
          isAdhocSlot: true,
        })
      }
    })
  }

  return Array.from(slotMap.values()).sort((a, b) => a.start.localeCompare(b.start))
}

/**
 * Builds schedule matrix exclusively for THIS coach.
 * Every class card belongs to this coach. No other coaches.
 */
export function buildCoachWeeklySchedule(
  coach = {},
  existingClasses = [],
  customSlots = [],
  settings = DEFAULT_SCHEDULE_SETTINGS
) {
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

  const activeTimeSlots = resolveActiveTimeSlots(settings, customSlots)
  const activeDayGroupIds = settings.activeDayGroupIds || ['even', 'odd', 'thu']
  const activeDayGroups = ALL_DAY_GROUPS.filter(dg => activeDayGroupIds.includes(dg.id))

  const scheduleByCell = {}

  DEFAULT_COACH_VENUES.forEach(venue => {
    ALL_DAY_GROUPS.forEach(dayGroup => {
      ALL_STANDARD_TIME_SLOTS.forEach(slot => {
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
      const title = cls.title || 'کلاس حضوری'
      const capacity = Number(cls.capacity) || 10
      const booked = Number(cls.booked) || 0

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

  // Merge Ad-Hoc / Custom Slots added by coach
  if (Array.isArray(customSlots) && customSlots.length > 0) {
    customSlots.forEach(cs => {
      const venueId = cs.venueId || 'main_hall'
      const dayGroupId = cs.dayGroupId || 'even'
      const slotId = cs.slotId || `t_${cs.start?.replace(':', '_') || 'custom'}`
      const cellKey = `${venueId}_${dayGroupId}_${slotId}`

      const venueObj = DEFAULT_COACH_VENUES.find(v => v.id === venueId) || DEFAULT_COACH_VENUES[0]
      const dayObj = ALL_DAY_GROUPS.find(d => d.id === dayGroupId) || ALL_DAY_GROUPS[0]

      const isBreak = cs.type === 'break'
      const isConsultation = cs.type === 'consultation'
      const isVip = cs.type === 'vip'

      const customItem = {
        id: cs.id || `adhoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: cs.title || (isBreak ? 'وقت استراحت مربی' : isConsultation ? 'مشاوره و ارزیابی اختصاصی' : 'سانس فوق‌العاده'),
        discipline: cs.discipline || (isBreak ? 'BREAK' : isConsultation ? 'BIO-ANALYSIS' : isVip ? 'VIP 1-ON-1' : 'SPECIAL'),
        coachName: coachName,
        coachAvatar: coachAvatar,
        isPrimaryCoach: true,
        type: cs.type || 'adhoc',
        typeLabel: cs.typeLabel || (isBreak ? 'زمان استراحت' : isConsultation ? 'مشاوره و ارزیابی' : isVip ? 'خصوصی ۱ به ۱' : 'خارج از برنامه'),
        box: cs.box || (isVip ? 'VIP' : 'B1'),
        boxLabel: cs.boxLabel || (isVip ? 'سالن VIP' : 'باکس ۱'),
        capacity: cs.capacity || (isVip || isConsultation ? 1 : 8),
        booked: cs.booked || (isBreak ? 1 : 1),
        freeSeats: cs.freeSeats !== undefined ? cs.freeSeats : (isVip || isBreak ? 0 : 4),
        isFull: cs.isFull !== undefined ? cs.isFull : (isBreak || isVip),
        price: cs.price || 0,
        time: (cs.start && cs.end) ? `${cs.start} تا ${cs.end}` : 'سانس خارج از برنامه',
        days: dayObj.daysDesc,
        branchName: venueObj.name,
        notes: cs.notes || '',
        isAdhoc: true,
      }

      if (!scheduleByCell[cellKey]) {
        scheduleByCell[cellKey] = []
      }
      // Insert or append
      scheduleByCell[cellKey] = [customItem, ...scheduleByCell[cellKey].filter(x => x.id !== customItem.id)]
    })
  }

  // Filter slots if hideEmptySlots is enabled
  let finalTimeSlots = activeTimeSlots
  if (settings.hideEmptySlots) {
    finalTimeSlots = activeTimeSlots.filter(slot => {
      return DEFAULT_COACH_VENUES.some(v => {
        return activeDayGroups.some(d => {
          const key = `${v.id}_${d.id}_${slot.id}`
          return (scheduleByCell[key] || []).length > 0
        })
      })
    })
  }

  return {
    branches: DEFAULT_COACH_VENUES,
    timeSlots: finalTimeSlots,
    dayGroups: activeDayGroups,
    scheduleByCell,
  }
}
