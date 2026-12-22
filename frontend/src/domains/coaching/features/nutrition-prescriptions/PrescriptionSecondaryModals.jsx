import CoachCustomFoodModal from './components/CoachCustomFoodModal.jsx'
import CopyDayPlanModal from './components/CopyDayPlanModal.jsx'
import SportsDietPresetsModal from './components/SportsDietPresetsModal.jsx'
import CoachDietBankPickerModal from './components/CoachDietBankPickerModal.jsx'
import FoodSubstitutesModal from './components/FoodSubstitutesModal.jsx'
import AutoBalanceMealModal from './components/AutoBalanceMealModal.jsx'
import CopyMealModal from './components/CopyMealModal.jsx'
import CoachCustomRecipeModal from './components/CoachCustomRecipeModal.jsx'
import CoachRecipePickerModal from './components/CoachRecipePickerModal.jsx'

export default function PrescriptionSecondaryModals({
  customFoodProps,
  copyDayProps,
  presetsProps,
  dietBankProps,
  substitutesProps,
  autoBalanceProps,
  copyMealProps,
  customRecipeProps,
  recipePickerProps,
}) {
  return (
    <>
      <CoachCustomFoodModal {...customFoodProps} />
      <CopyDayPlanModal {...copyDayProps} />
      <SportsDietPresetsModal {...presetsProps} />
      <CoachDietBankPickerModal {...dietBankProps} />
      <FoodSubstitutesModal {...substitutesProps} />
      <AutoBalanceMealModal {...autoBalanceProps} />
      <CopyMealModal {...copyMealProps} />
      <CoachCustomRecipeModal {...customRecipeProps} />
      <CoachRecipePickerModal {...recipePickerProps} />
    </>
  )
}
