import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { lastBW } from '@domains/workout/lib/history/history.js'
import { TOOLS_BY_ID } from '../lib/tools-catalog.js'
import ToolArt from './ToolArt.jsx'
import {
  PlateTool,
  PowerliftingScoreTool,
  RmTool,
  RpeTool,
  StrengthRatioTool,
  WarmupTool,
} from './StrengthTools.jsx'
import { BmiTool, BodyFatTool, FfmiTool } from './BodyTools.jsx'
import {
  CaloricPaceTool,
  CalTool,
  FoodSwapTool,
  ProteinTool,
  WaterTool,
} from './NutritionTools.jsx'
import {
  CaffeineCutoffTool,
  CalorieBalanceTool,
  CreatineDoseTool,
  FastingWindowTool,
  HrZonesTool,
  SleepCyclesTool,
  StructuralBalanceTool,
  VolumeTonnageTool,
  WhtrTool,
} from './BioPadExtraTools.jsx'
import {
  BarDumbbellTool,
  CycleTrainingTool,
  ElectrolytesTool,
  Glp1ProteinTool,
  MealProteinSplitTool,
  PacePredictorTool,
  ProteinCostTool,
  RestTimerTool,
  SleepNeedTool,
  StepsDistanceTool,
  WorkoutBurnTool,
} from './BioPadProTools.jsx'

export default function ToolDetailPanel({ toolId, embedded = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const meta = TOOLS_BY_ID[toolId] || TOOLS_BY_ID.rm

  const seed = useMemo(() => {
    const bw = lastBW(S)?.w
    const rawGender = String(S?.profile?.gender || user?.gender || S?.gender || '').toLowerCase()
    const isFemale = ['female', 'woman', 'زن', 'خانم', 'خانوم', 'بانو'].includes(rawGender)
    return {
      weightKg: Number(bw) || Number(S?.profile?.weight) || 75,
      heightCm: Number(S?.profile?.height) || 175,
      age: Number(S?.profile?.age) || 28,
      sex: isFemale ? 'female' : 'male',
      unit: S?.unit === 'lb' ? 'lb' : 'kg',
      proteinPerKg: Number(S?.nutrition?.targets?.proteinPerKg) || 2.0,
    }
  }, [S, user])

  const renderCalculator = () => {
    switch (meta.id) {
      case 'rm':
        return <RmTool S={S} seed={seed} isFa={isFa} />
      case 'plate':
        return <PlateTool S={S} seed={seed} isFa={isFa} />
      case 'warmup':
        return <WarmupTool seed={seed} isFa={isFa} />
      case 'rpe':
        return <RpeTool seed={seed} isFa={isFa} />
      case 'dots':
        return <PowerliftingScoreTool mode="dots" seed={seed} isFa={isFa} />
      case 'wilks':
        return <PowerliftingScoreTool mode="wilks" seed={seed} isFa={isFa} />
      case 'strength-ratio':
        return <StrengthRatioTool seed={seed} isFa={isFa} />
      case 'structural-balance':
        return <StructuralBalanceTool seed={seed} isFa={isFa} />
      case 'volume-tonnage':
        return <VolumeTonnageTool seed={seed} isFa={isFa} />
      case 'bar-dumbbell':
        return <BarDumbbellTool seed={seed} isFa={isFa} />
      case 'rest-timer':
        return <RestTimerTool isFa={isFa} />
      case 'workout-burn':
        return <WorkoutBurnTool seed={seed} isFa={isFa} />
      case 'pace-predictor':
        return <PacePredictorTool isFa={isFa} />
      case 'steps-distance':
        return <StepsDistanceTool seed={seed} isFa={isFa} />
      case 'bmi':
        return <BmiTool seed={seed} isFa={isFa} />
      case 'bf':
        return <BodyFatTool seed={seed} isFa={isFa} />
      case 'ffmi':
        return <FfmiTool seed={seed} isFa={isFa} />
      case 'whtr':
        return <WhtrTool seed={seed} isFa={isFa} />
      case 'cal':
        return <CalTool seed={seed} isFa={isFa} />
      case 'protein':
        return <ProteinTool seed={seed} isFa={isFa} />
      case 'water':
        return <WaterTool seed={seed} isFa={isFa} />
      case 'creatine-dose':
        return <CreatineDoseTool seed={seed} isFa={isFa} />
      case 'caloric-pace':
        return <CaloricPaceTool seed={seed} isFa={isFa} />
      case 'calorie-balance':
        return <CalorieBalanceTool isFa={isFa} />
      case 'fasting-window':
        return <FastingWindowTool isFa={isFa} />
      case 'food-swap':
        return <FoodSwapTool isFa={isFa} />
      case 'protein-cost':
        return <ProteinCostTool isFa={isFa} />
      case 'meal-protein-split':
        return <MealProteinSplitTool seed={seed} isFa={isFa} />
      case 'electrolytes':
        return <ElectrolytesTool isFa={isFa} />
      case 'glp1-protein':
        return <Glp1ProteinTool seed={seed} isFa={isFa} />
      case 'hr-zones':
        return <HrZonesTool seed={seed} isFa={isFa} />
      case 'caffeine-cutoff':
        return <CaffeineCutoffTool isFa={isFa} />
      case 'sleep-cycles':
        return <SleepCyclesTool isFa={isFa} />
      case 'sleep-need':
        return <SleepNeedTool isFa={isFa} />
      case 'cycle-training':
        return <CycleTrainingTool isFa={isFa} />
      default:
        return <RmTool S={S} seed={seed} isFa={isFa} />
    }
  }

  return (
    <div className={embedded ? '' : 'card rounded-3xl p-4 sm:p-5'}>
      <div className="mb-4 flex items-center gap-3">
        <ToolArt id={meta.id} size={48} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="text-[15px] font-extrabold leading-tight text-[var(--label)]">
            {isFa ? meta.titleFa : meta.titleEn}
          </div>
          <div className="text-xs leading-snug text-[var(--label-2)]">
            {isFa ? meta.descFa : meta.descEn}
          </div>
        </div>
      </div>
      {renderCalculator()}
    </div>
  )
}
