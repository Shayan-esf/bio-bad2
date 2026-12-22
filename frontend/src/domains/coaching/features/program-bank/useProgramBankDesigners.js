import { dietDraftFromRecord, supplementDraftFromRecord } from './lib/public-program-bank.js'

export function useProgramBankDesigners({
  coachDietBank,
  coachSupplementBank,
  coachBundleBank,
  setDietDesigner,
  setStackDesigner,
  setBundleDesigner,
  onSaveToBank,
  onUpdateBankItem,
  toast,
}) {
  const openDietDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setDietDesigner({ initial: null })
      return
    }
    const record = (coachDietBank || []).find(r => r.id === item.id)
    if (!record) return
    const draft = dietDraftFromRecord(record)
    if (mode === 'duplicate') {
      delete draft.id
      draft.title = `${draft.title} (کپی)`
    }
    setDietDesigner({ initial: draft })
  }

  const openStackDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setStackDesigner({ initial: null })
      return
    }
    const record = (coachSupplementBank || []).find(r => r.id === item.id)
    if (!record) return
    const draft = supplementDraftFromRecord(record)
    if (mode === 'duplicate') {
      delete draft.id
      draft.title = `${draft.title} (کپی)`
    }
    setStackDesigner({ initial: draft })
  }

  const handleSaveCustomDiet = draft => {
    const subtitle = draft.descriptionFa?.trim() || 'الگوی رژیم سفارشی مربی'
    const payload = {
      badgeFa: draft.badgeFa,
      tag: draft.tag,
      descriptionFa: draft.descriptionFa,
      targetKcalAvg: draft.targetKcalAvg,
      proteinAvg: draft.proteinAvg,
      carbsAvg: draft.carbsAvg,
      fatAvg: draft.fatAvg,
      meals: draft.meals,
    }
    if (draft.id && onUpdateBankItem) {
      onUpdateBankItem(draft.id, { title: draft.title, subtitle, payload })
      toast(`رژیم «${draft.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({ kind: 'diet', title: draft.title, subtitle, source: 'custom', payload })
      toast(`رژیم «${draft.title}» در بانک رژیم‌های شما ذخیره شد.`)
    }
    setDietDesigner(null)
  }

  const handleSaveCustomStack = draft => {
    const subtitle = draft.desc?.trim() || 'استک مکمل سفارشی مربی'
    const payload = { desc: draft.desc, target: draft.target, supplements: draft.supplements }
    if (draft.id && onUpdateBankItem) {
      onUpdateBankItem(draft.id, { title: draft.title, subtitle, payload })
      toast(`استک «${draft.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({ kind: 'supplement', title: draft.title, subtitle, source: 'custom', payload })
      toast(`استک «${draft.title}» در بانک مکمل‌های شما ذخیره شد.`)
    }
    setStackDesigner(null)
  }

  const openBundleDesigner = (mode, item = null) => {
    if (mode === 'create' || !item) {
      setBundleDesigner({ initial: null })
      return
    }
    const record = (coachBundleBank || []).find(r => r.id === item.id)
    if (!record) return
    const initial = {
      id: record.id,
      title: record.title,
      subtitle: record.subtitle,
      payload: record.payload || {},
    }
    if (mode === 'duplicate') {
      delete initial.id
      initial.title = `${record.title} (کپی)`
    }
    setBundleDesigner({ initial })
  }

  const handleSaveCustomBundle = bundle => {
    const subtitle = bundle.subtitle?.trim() || 'باندل اختصاصی ۳۶۰ درجه مربی'
    const payload = bundle.payload || {}
    if (bundle.id && onUpdateBankItem) {
      onUpdateBankItem(bundle.id, { title: bundle.title, subtitle, payload })
      toast(`پکیج «${bundle.title}» در بانک شما به‌روزرسانی شد.`)
    } else {
      onSaveToBank?.({ kind: 'bundle', title: bundle.title, subtitle, source: 'custom', payload })
      toast(`پکیج «${bundle.title}» در بانک اختصاصی شما ذخیره شد.`)
    }
    setBundleDesigner(null)
  }

  return {
    openDietDesigner,
    openStackDesigner,
    handleSaveCustomDiet,
    handleSaveCustomStack,
    openBundleDesigner,
    handleSaveCustomBundle,
  }
}
