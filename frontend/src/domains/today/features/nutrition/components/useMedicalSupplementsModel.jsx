import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import SupplementPickerSheet from './SupplementPickerSheet.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  SUPPLEMENT_CATALOG,
  groupSupplementsByTimingWindow,
  detectSupplementInteractions,
} from '../../../../nutrition/lib/supplements/supplement-catalog.js'
import { MEDICAL_SUPPLEMENTS_CATALOG } from '../../../../nutrition/lib/nutrition/nutrition.js'

export function useMedicalSupplementsModel({
  activeMedicalSupplements,
  dayLog,
  onToggleActiveMedicalSupplement,
  onToggleDayMedicalSupplement,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  // Coach-prescribed supplements from diet plan
  const coachPrescribed = useMemo(() => {
    return S?.dietPlan?.supplements || S?.nutrition?.prescribedSupplements || []
  }, [S?.dietPlan?.supplements, S?.nutrition?.prescribedSupplements])

  // Custom user supplements stored in targets.customSupplements
  const customSupplements = useMemo(() => {
    return S?.nutrition?.targets?.customSupplements || []
  }, [S?.nutrition?.targets?.customSupplements])

  // Modal State: «مکمل را انتخاب کنید...»
  // (picker moved to bottom sheet — no local open state needed)
  const takenList = dayLog.medicalSupplements || []

  // Combine built-in medical supplements and all 69 supplement catalog items
  const unifiedCatalog = useMemo(() => {
    const list = [...SUPPLEMENT_CATALOG]
    MEDICAL_SUPPLEMENTS_CATALOG.forEach(med => {
      if (!list.some(s => s.name === med.title || s.id === med.id)) {
        list.push({
          id: med.id,
          name: med.title,
          category: 'health_joints',
          defaultDosage: med.dose,
          defaultTiming: med.timing,
          defaultMethod: 'همراه با آب',
          tag: 'درمانی',
          icon: med.icon || 'moon',
        })
      }
    })
    return list
  }, [])

  // Per-user timing override chosen in the picker add-flow: { [supplementId]: timingText }
  const supplementTimings = useMemo(() => {
    return S?.nutrition?.targets?.supplementTimings || {}
  }, [S?.nutrition?.targets?.supplementTimings])

  // Active items list: combining activeMedicalSupplements IDs, custom user supplements, and coach prescriptions
  const activeItems = useMemo(() => {
    const items = []

    // 1. Coach prescribed
    coachPrescribed.forEach((cs, idx) => {
      items.push({
        id: `coach_rx_${idx}_${cs.name}`,
        title: cs.name,
        dose: cs.dosage || 'طبق نسخه مربی',
        timing: cs.timing || 'طبق برنامه',
        method: cs.method || 'همراه با آب',
        isCoachPrescribed: true,
      })
    })

    // 2. Active from standard/medical catalogs
    activeMedicalSupplements.forEach(id => {
      const foundInUnified = unifiedCatalog.find(u => u.id === id)
      if (foundInUnified) {
        items.push({
          id: foundInUnified.id,
          title: foundInUnified.name,
          dose: foundInUnified.defaultDosage,
          timing: supplementTimings[id] || foundInUnified.defaultTiming,
          method: foundInUnified.defaultMethod,
          isCoachPrescribed: false,
        })
        return
      }
      const foundInMed = MEDICAL_SUPPLEMENTS_CATALOG.find(m => m.id === id)
      if (foundInMed) {
        items.push({
          id: foundInMed.id,
          title: foundInMed.title,
          dose: foundInMed.dose,
          timing: supplementTimings[id] || foundInMed.timing,
          method: 'همراه با آب',
          isCoachPrescribed: false,
        })
      }
    })

    // 3. User custom supplements
    customSupplements.forEach(cust => {
      items.push({
        id: cust.id,
        title: cust.name,
        dose: cust.dosage,
        timing: cust.timing,
        method: cust.method,
        isCoachPrescribed: false,
        isCustom: true,
      })
    })

    return items
  }, [coachPrescribed, activeMedicalSupplements, unifiedCatalog, customSupplements, supplementTimings])

  const takenCount = activeItems.filter(m => takenList.includes(m.id)).length

  // Biological timing window grouping
  const groupedActiveItems = useMemo(() => {
    return groupSupplementsByTimingWindow(activeItems)
  }, [activeItems])

  // Scientific interactions & warnings
  const interactions = useMemo(() => {
    return detectSupplementInteractions(activeItems.map(a => ({ name: a.title, timing: a.timing })))
  }, [activeItems])

  // Handlers with Direct Profile Sync
  // `chosenTiming` comes from the picker's timing chooser (workout window + optional clock/range)
  const handleToggleFromCatalog = (sup, chosenTiming) => {
    const current =
      useStore.getState().S?.nutrition?.targets?.activeMedicalSupplements || activeMedicalSupplements
    const isAlreadyActive = current.includes(sup.id)
    onToggleActiveMedicalSupplement(sup.id)

    // Direct synchronization to profile
    update(draft => {
      if (!draft.profile) draft.profile = {}
      if (!Array.isArray(draft.profile.supplements)) draft.profile.supplements = []
      if (!draft.nutrition) draft.nutrition = {}
      if (!draft.nutrition.targets) draft.nutrition.targets = {}
      if (!draft.nutrition.targets.supplementTimings) draft.nutrition.targets.supplementTimings = {}
      if (isAlreadyActive) {
        draft.profile.supplements = draft.profile.supplements.filter(s => s !== sup.id && s !== sup.name)
        delete draft.nutrition.targets.supplementTimings[sup.id]
      } else {
        if (!draft.profile.supplements.includes(sup.id)) {
          draft.profile.supplements.push(sup.id)
        }
        if (chosenTiming) {
          draft.nutrition.targets.supplementTimings[sup.id] = chosenTiming
        }
      }
      draft.profile._ts = Date.now()
    })

    toast(
      isAlreadyActive
        ? `مکمل «${sup.name}» از روتین و پروفایل شما حذف شد.`
        : `مکمل «${sup.name}»${chosenTiming ? ` برای ${chosenTiming}` : ''} به برنامه روزانه و پروفایل شما اضافه شد.`
    )
  }

  const handleSaveCustom = ({ name, timing, dosage, method }) => {
    if (!name.trim()) return

    const newCustom = {
      id: `usr_sup_${Date.now()}`,
      name: name.trim(),
      timing: timing.trim() || 'روزانه',
      dosage: dosage.trim() || '۱ وعده استاندارد',
      method: method.trim() || 'همراه با آب',
    }

    update(draft => {
      if (!draft.nutrition) draft.nutrition = {}
      if (!draft.nutrition.targets) draft.nutrition.targets = {}
      if (!Array.isArray(draft.nutrition.targets.customSupplements)) {
        draft.nutrition.targets.customSupplements = []
      }
      draft.nutrition.targets.customSupplements.push(newCustom)

      // Direct synchronization to profile
      if (!draft.profile) draft.profile = {}
      if (!Array.isArray(draft.profile.supplements)) {
        draft.profile.supplements = []
      }
      if (!draft.profile.supplements.includes(newCustom.name)) {
        draft.profile.supplements.push(newCustom.name)
      }
      if (!Array.isArray(draft.profile.prescribedSupplements)) {
        draft.profile.prescribedSupplements = []
      }
      draft.profile.prescribedSupplements.push(newCustom)
      draft.profile._ts = Date.now()
    })

    toast(`مکمل سفارشی «${newCustom.name}» در پروفایل و صفحه مکمل‌ها با موفقیت ثبت شد.`)
  }

  const handleRemoveCustom = customId => {
    update(draft => {
      let removedName = ''
      if (draft.nutrition?.targets?.customSupplements) {
        const found = draft.nutrition.targets.customSupplements.find(c => c.id === customId)
        removedName = found?.name || ''
        draft.nutrition.targets.customSupplements = draft.nutrition.targets.customSupplements.filter(
          c => c.id !== customId
        )
      }
      if (draft.profile?.supplements && removedName) {
        draft.profile.supplements = draft.profile.supplements.filter(s => s !== customId && s !== removedName)
      }
      if (draft.profile?.prescribedSupplements) {
        draft.profile.prescribedSupplements = draft.profile.prescribedSupplements.filter(s => s.id !== customId)
      }
      if (draft.profile) draft.profile._ts = Date.now()
    })
    toast('مکمل سفارشی از برنامه و پروفایل حذف شد.')
  }

  // Batch toggle all items in a timing window
  const handleBatchToggleWindow = itemsInWindow => {
    const uncompleted = itemsInWindow.filter(item => !takenList.includes(item.id))
    if (uncompleted.length > 0) {
      uncompleted.forEach(item => {
        onToggleDayMedicalSupplement(item.id)
      })
      toast(`مصرف ${toPersianDigits(uncompleted.length)} مکمل این وعده با یک کلیک ثبت شد.`)
    } else {
      itemsInWindow.forEach(item => {
        onToggleDayMedicalSupplement(item.id)
      })
      toast('وضعیت مصرف مکمل‌های این وعده تغییر یافت.')
    }
  }

  // Open supplement picker as bottom sheet (70% height)
  const openPicker = () => {
    useUI.getState().openSheet(close => (
      <SupplementPickerSheet
        close={close}
        activeMedicalSupplements={activeMedicalSupplements}
        unifiedCatalog={unifiedCatalog}
        onToggleFromCatalog={handleToggleFromCatalog}
        onSaveCustom={handleSaveCustom}
      />
    ))
  }

  return {
    isFa,
    activeItems,
    takenCount,
    takenList,
    groupedActiveItems,
    interactions,
    openPicker,
    handleBatchToggleWindow,
    removeFromRoutine: item => {
      if (item.isCustom) handleRemoveCustom(item.id)
      else if ((useStore.getState().S?.nutrition?.targets?.activeMedicalSupplements || activeMedicalSupplements).includes(item.id)) {
        handleToggleFromCatalog({ id: item.id, name: item.title })
      }
    },
  }
}
