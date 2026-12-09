import { create } from 'zustand'

const STORAGE_KEY = 'biopod_companion_v1'

export const COMPANION_PALETTES = {
  blue: {
    id: 'blue',
    nameFa: 'آبی اقیانوسی',
    primary: '#2563EB',
    secondary: '#1D4ED8',
    glow: '#60A5FA',
    bg: 'from-blue-500/20 via-sky-500/10 to-transparent',
    bubbleTone: 'blue',
  },
  cyan: {
    id: 'cyan',
    nameFa: 'فیروزه‌ای انرژی',
    primary: '#0891B2',
    secondary: '#0E7490',
    glow: '#22D3EE',
    bg: 'from-cyan-500/20 via-teal-500/10 to-transparent',
    bubbleTone: 'cyan',
  },
  violet: {
    id: 'violet',
    nameFa: 'بنفش کهکشانی',
    primary: '#7C3AED',
    secondary: '#6D28D9',
    glow: '#A78BFA',
    bg: 'from-purple-500/20 via-indigo-500/10 to-transparent',
    bubbleTone: 'purple',
  },
  pink: {
    id: 'pink',
    nameFa: 'صورتی آبنباتی',
    primary: '#DB2777',
    secondary: '#BE185D',
    glow: '#F472B6',
    bg: 'from-pink-500/20 via-rose-500/10 to-transparent',
    bubbleTone: 'pink',
  },
  mint: {
    id: 'mint',
    nameFa: 'سبز نعنایی',
    primary: '#059669',
    secondary: '#047857',
    glow: '#34D399',
    bg: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    bubbleTone: 'emerald',
  },
  amber: {
    id: 'amber',
    nameFa: 'انبه‌ای پرانرژی',
    primary: '#D97706',
    secondary: '#B45309',
    glow: '#FBBF24',
    bg: 'from-amber-500/20 via-orange-500/10 to-transparent',
    bubbleTone: 'amber',
  },
}

export const PERSONALITY_TRAITS = [
  {
    id: 'friendly',
    titleFa: 'مهربان و صمیمی',
    subtitleFa: 'همیشه تشویقت می‌کنه و بهت روحیه می‌ده',
    icon: 'heart',
    greetingFa: 'سلام مهربون! خیلی خوشحالم که پیش همیم.',
  },
  {
    id: 'energetic',
    titleFa: 'بمب انرژی و انگیزه',
    subtitleFa: 'با شوخ‌طبعی و هیجان بالا هلت می‌ده جلو',
    icon: 'bolt',
    greetingFa: 'سلام قهرمان! بزن بریم بترکونیم!',
  },
  {
    id: 'calm',
    titleFa: 'آرامش‌بخش و متمرکز',
    subtitleFa: 'قدم‌به‌قدم بدون استرس کنارت تمرین می‌کنه',
    icon: 'sparkles',
    greetingFa: 'سلام رفیق؛ آروم و پیوسته میریم برای هدف.',
  },
  {
    id: 'disciplined',
    titleFa: 'مربی دقیق و جدی',
    subtitleFa: 'روی رکوردها، تکرارها و استمرار تمرکز داره',
    icon: 'shield',
    greetingFa: 'آماده‌ای؟ وقت ساختن یه انضباط پولادینه.',
  },
]

export const NAME_SUGGESTIONS = [
  'فندق',
  'گردولک',
  'لوبیا',
  'نخودی',
  'بادوم',
  'تپلچه',
  'فلفلی',
  'پسته',
  'سیمبا',
  'تایتان',
]

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        name: parsed.name || 'فندق',
        title: parsed.title || 'گردولک',
        day: parsed.day || 1,
        colorKey: parsed.colorKey || 'blue',
        personality: parsed.personality || 'friendly',
        age: parsed.age || 36,
        gender: parsed.gender || null,
        maternalStatus: parsed.maternalStatus || null,
        goal: parsed.goal || null,
        feelings: parsed.feelings || [],
        obstacles: parsed.obstacles || [],
        philosophyPriority: parsed.philosophyPriority || 'diet_first',
        workoutDays: parsed.workoutDays || 3,
        workoutLocation: parsed.workoutLocation || 'commercial_gym',
        availableEquipment: parsed.availableEquipment || null,
        targetMuscles: parsed.targetMuscles || ['all'],
        fitnessLevel: parsed.fitnessLevel || 'advanced',
        previousJourney: parsed.previousJourney || 'reached_lost',
        injuries: parsed.injuries || [],
        workoutIntensity: parsed.workoutIntensity || 'challenging',
        workoutDuration: parsed.workoutDuration || 60,
        mindsetStatements: parsed.mindsetStatements || [],
        dailyMeals: parsed.dailyMeals || '3',
        allergies: parsed.allergies || [],
        dietPreference: parsed.dietPreference || 'regular',
        height: parsed.height || 176,
        weight: parsed.weight || 78,
        waist: parsed.waist || null,
        wrist: parsed.wrist || null,
        bodyType: parsed.bodyType || 'average',
        bellyType: parsed.bellyType || 'firm_protruding',
        targetBodyType: parsed.targetBodyType || 'muscular',
        targetWeight: parsed.targetWeight || 119,
        lastIdealBodyTime: parsed.lastIdealBodyTime || '1_to_3_years',
        dailyActivityLevel: parsed.dailyActivityLevel || 'heavy_labor',
        weightLossPace: parsed.weightLossPace || 500,
        targetReward: parsed.targetReward || 'gift',
        avatarCustomization: parsed.avatarCustomization || { hairStyle: 'slick', hairColor: 'default', glasses: 'nerd' },
        occupation: parsed.occupation || 'student',
        voiceEnabled: parsed.voiceEnabled ?? true,
        completedOnboarding: !!parsed.completedOnboarding,
        level: parsed.level || 1,
        xp: parsed.xp || 0,
        streak: parsed.streak || 1,
        happiness: parsed.happiness || 100,
        unlockedOutfits: parsed.unlockedOutfits || ['classic'],
        activeOutfit: parsed.activeOutfit || 'classic',
      }
    }
  } catch (e) {
    console.error('Failed reading companion storage', e)
  }

  return {
    name: 'فندق',
    title: 'گردولک',
    day: 1,
    colorKey: 'blue',
    personality: 'friendly',
    age: 36,
    gender: null,
    maternalStatus: null,
    goal: null,
    feelings: [],
    obstacles: [],
    philosophyPriority: 'diet_first',
    workoutDays: 3,
    workoutLocation: 'commercial_gym',
    availableEquipment: null,
    targetMuscles: ['all'],
    fitnessLevel: 'advanced',
    previousJourney: 'reached_lost',
    injuries: [],
    workoutIntensity: 'challenging',
    workoutDuration: 60,
    mindsetStatements: [],
    dailyMeals: '3',
    allergies: [],
    dietPreference: 'regular',
    height: 176,
    weight: 78,
    waist: null,
    wrist: null,
    bodyType: 'average',
    bellyType: 'firm_protruding',
    targetBodyType: 'muscular',
    targetWeight: 119,
    lastIdealBodyTime: '1_to_3_years',
    dailyActivityLevel: 'heavy_labor',
    weightLossPace: 500,
    targetReward: 'gift',
    avatarCustomization: { hairStyle: 'slick', hairColor: 'default', glasses: 'nerd' },
    occupation: 'student',
    voiceEnabled: true,
    completedOnboarding: false,
    level: 1,
    xp: 0,
    streak: 1,
    happiness: 100,
    unlockedOutfits: ['classic'],
    activeOutfit: 'classic',
  }
}

function persistState(state) {
  try {
    const toSave = {
      name: state.name,
      title: state.title,
      day: state.day,
      colorKey: state.colorKey,
      personality: state.personality,
      age: state.age,
      gender: state.gender,
      maternalStatus: state.maternalStatus,
      goal: state.goal,
      feelings: state.feelings,
      obstacles: state.obstacles,
      philosophyPriority: state.philosophyPriority,
      workoutDays: state.workoutDays,
      workoutLocation: state.workoutLocation,
      availableEquipment: state.availableEquipment,
      targetMuscles: state.targetMuscles,
      fitnessLevel: state.fitnessLevel,
      previousJourney: state.previousJourney,
      injuries: state.injuries,
      workoutIntensity: state.workoutIntensity,
      workoutDuration: state.workoutDuration,
      mindsetStatements: state.mindsetStatements,
      dailyMeals: state.dailyMeals,
      allergies: state.allergies,
      dietPreference: state.dietPreference,
      height: state.height,
      weight: state.weight,
      waist: state.waist,
      wrist: state.wrist,
      bodyType: state.bodyType,
      bellyType: state.bellyType,
      targetBodyType: state.targetBodyType,
      targetWeight: state.targetWeight,
      lastIdealBodyTime: state.lastIdealBodyTime,
      dailyActivityLevel: state.dailyActivityLevel,
      weightLossPace: state.weightLossPace,
      targetReward: state.targetReward,
      avatarCustomization: state.avatarCustomization,
      occupation: state.occupation,
      voiceEnabled: state.voiceEnabled,
      completedOnboarding: state.completedOnboarding,
      level: state.level,
      xp: state.xp,
      streak: state.streak,
      happiness: state.happiness,
      unlockedOutfits: state.unlockedOutfits,
      activeOutfit: state.activeOutfit,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  } catch (e) {
    console.error('Failed writing companion storage', e)
  }
}

export const useCompanionStore = create((set, get) => ({
  ...loadInitialState(),

  setName: (name) => {
    const clean = String(name || '').trim() || 'فندق'
    set({ name: clean })
    persistState(get())
  },

  setColorKey: (colorKey) => {
    if (COMPANION_PALETTES[colorKey]) {
      set({ colorKey })
      persistState(get())
    }
  },

  setPersonality: (personality) => {
    set({ personality })
    persistState(get())
  },

  setAge: (age) => {
    const num = Math.max(12, Math.min(90, Number(age) || 36))
    set({ age: num })
    persistState(get())
  },

  setGender: (gender) => {
    set({ gender })
    persistState(get())
  },

  setMaternalStatus: (maternalStatus) => {
    set({ maternalStatus })
    persistState(get())
  },

  setGoal: (goal) => {
    set({ goal })
    persistState(get())
  },

  setFeelings: (feelings) => {
    set({ feelings })
    persistState(get())
  },

  setObstacles: (obstacles) => {
    set({ obstacles })
    persistState(get())
  },

  setPhilosophyPriority: (philosophyPriority) => {
    set({ philosophyPriority })
    persistState(get())
  },

  setWorkoutDays: (workoutDays) => {
    set({ workoutDays: Number(workoutDays) || 3 })
    persistState(get())
  },

  setTargetMuscles: (targetMuscles) => {
    set({ targetMuscles: Array.isArray(targetMuscles) ? targetMuscles : [targetMuscles] })
    persistState(get())
  },

  setFitnessLevel: (fitnessLevel) => {
    set({ fitnessLevel })
    persistState(get())
  },

  setPreviousJourney: (previousJourney) => {
    set({ previousJourney })
    persistState(get())
  },

  setInjuries: (injuries) => {
    const list = Array.isArray(injuries) ? injuries : [injuries]
    set({ injuries: list })
    persistState(get())
  },

  setWorkoutIntensity: (workoutIntensity) => {
    set({ workoutIntensity })
    persistState(get())
  },

  setWorkoutDuration: (workoutDuration) => {
    const num = Math.max(15, Math.min(120, Number(workoutDuration) || 60))
    set({ workoutDuration: num })
    persistState(get())
  },

  setWorkoutLocation: (workoutLocation) => {
    set({ workoutLocation: workoutLocation || 'commercial_gym' })
    persistState(get())
  },

  setAvailableEquipment: (availableEquipment) => {
    set({ availableEquipment: Array.isArray(availableEquipment) ? availableEquipment : null })
    persistState(get())
  },

  setMindsetStatements: (mindsetStatements) => {
    const list = Array.isArray(mindsetStatements) ? mindsetStatements : [mindsetStatements]
    set({ mindsetStatements: list })
    persistState(get())
  },

  setDailyMeals: (dailyMeals) => {
    set({ dailyMeals })
    persistState(get())
  },

  setAllergies: (allergies) => {
    const list = Array.isArray(allergies) ? allergies : [allergies]
    set({ allergies: list })
    persistState(get())
  },

  setDietPreference: (dietPreference) => {
    set({ dietPreference })
    persistState(get())
  },

  setHeight: (height) => {
    const num = Math.max(100, Math.min(230, Number(height) || 176))
    set({ height: num })
    persistState(get())
  },

  setWeight: (weight) => {
    const num = Math.max(30, Math.min(200, Number(weight) || 78))
    set({ weight: num })
    persistState(get())
  },

  setWaist: (waist) => {
    const num = waist ? Math.max(40, Math.min(180, Number(waist))) : null
    set({ waist: num })
    persistState(get())
  },

  setWrist: (wrist) => {
    const num = wrist ? Math.max(8, Math.min(30, Number(wrist))) : null
    set({ wrist: num })
    persistState(get())
  },

  setBodyType: (bodyType) => {
    set({ bodyType })
    persistState(get())
  },

  setBellyType: (bellyType) => {
    set({ bellyType })
    persistState(get())
  },

  setTargetBodyType: (targetBodyType) => {
    set({ targetBodyType })
    persistState(get())
  },

  setTargetWeight: (targetWeight) => {
    const num = Math.max(30, Math.min(200, Number(targetWeight) || 119))
    set({ targetWeight: num })
    persistState(get())
  },

  setLastIdealBodyTime: (lastIdealBodyTime) => {
    set({ lastIdealBodyTime })
    persistState(get())
  },

  setDailyActivityLevel: (dailyActivityLevel) => {
    set({ dailyActivityLevel })
    persistState(get())
  },

  setWeightLossPace: (weightLossPace) => {
    set({ weightLossPace: Number(weightLossPace) || 500 })
    persistState(get())
  },

  setTargetReward: (targetReward) => {
    set({ targetReward })
    persistState(get())
  },

  setAvatarCustomization: (avatarCustomization) => {
    set((state) => ({
      avatarCustomization: { ...state.avatarCustomization, ...avatarCustomization },
    }))
    persistState(get())
  },

  setOccupation: (occupation) => {
    set({ occupation })
    persistState(get())
  },

  setVoiceEnabled: (voiceEnabled) => {
    set({ voiceEnabled })
    persistState(get())
  },

  completeOnboarding: () => {
    set({ completedOnboarding: true })
    persistState(get())
  },

  resetCompanion: () => {
    const reset = {
      name: 'فندق',
      title: 'گردولک',
      day: 1,
      colorKey: 'blue',
      personality: 'friendly',
      voiceEnabled: true,
      completedOnboarding: false,
      level: 1,
      xp: 0,
      streak: 1,
      happiness: 100,
      unlockedOutfits: ['classic'],
      activeOutfit: 'classic',
    }
    set(reset)
    persistState(get())
  },

  addXP: (amount = 10) => {
    const currentXP = get().xp + amount
    const needed = get().level * 100
    if (currentXP >= needed) {
      set({
        level: get().level + 1,
        xp: currentXP - needed,
        happiness: 100,
      })
    } else {
      set({ xp: currentXP })
    }
    persistState(get())
  },
}))
