import Icon from '@shared/ui/Icon.jsx'
import { SUPPLEMENT_CATALOG } from '../../../nutrition/lib/supplements/supplement-catalog.js'

export function buildBankKpis({
  bankKind,
  workoutSubTab,
  kpiTile,
  exerciseList,
  withMedia,
  withCues,
  customRoutines,
  effectiveSplits,
  routineBankCatalog,
  allDietItems,
  customDietItems,
  dietStats,
  allStackItems,
  customSupplementItems,
  allBundles,
  customBundles,
  traineesList,
}) {
  if (bankKind === 'workout') {
    if (workoutSubTab === 'exercises') {
      return [
        { icon: 'dumbbell', tile: kpiTile, label: 'کل حرکات اختصاصی', value: exerciseList.length, suffix: 'حرکت' },
        { icon: 'video', tile: kpiTile, label: 'دارای گیف و ویدیو', value: withMedia, suffix: 'رسانه' },
        { icon: 'sparkles', tile: kpiTile, label: 'دارای راهنمای فرم', value: withCues, suffix: 'باید و نباید' },
      ]
    }
    return [
      { icon: 'dumbbell', tile: kpiTile, label: 'برنامه‌های بانک', value: customRoutines.length + effectiveSplits.length + routineBankCatalog.length, suffix: 'الگو' },
      { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customRoutines.length, suffix: 'روتین' },
      { icon: 'calendar', tile: kpiTile, label: 'اسپلیت‌های پایه', value: effectiveSplits.length, suffix: 'اسپلیت' },
    ]
  }
  if (bankKind === 'diet') {
    return [
      { icon: 'crown', tile: kpiTile, label: 'بانک عمومی ادمین', value: allDietItems.filter(i => i.isPublic).length, suffix: 'رژیم منتشرشده' },
      { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customDietItems.length, suffix: 'رژیم' },
      { icon: 'flame', tile: kpiTile, label: 'بازه کالری بانک', value: `${dietStats.minKcal}–${dietStats.maxKcal}`, suffix: 'kcal' },
    ]
  }
  if (bankKind === 'supplement') {
    return [
      { icon: 'crown', tile: kpiTile, label: 'بانک عمومی ادمین', value: allStackItems.filter(i => i.isPublic).length, suffix: 'استک منتشرشده' },
      { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customSupplementItems.length, suffix: 'استک' },
      { icon: 'book', tile: kpiTile, label: 'کاتالوگ مکمل', value: SUPPLEMENT_CATALOG.length, suffix: 'مکمل' },
    ]
  }
  return [
    { icon: 'rocket', tile: kpiTile, label: 'کل پکیج‌های ۳۶۰°', value: allBundles.length, suffix: 'پکیج' },
    { icon: 'pencil', tile: kpiTile, label: 'اختصاصی مربی', value: customBundles.length, suffix: 'پکیج من' },
    { icon: 'person', tile: kpiTile, label: 'شاگردان قابل مقایسه', value: traineesList.length, suffix: 'شاگرد' },
  ]
}

export function buildSortOptions(bankKind) {
  if (bankKind === 'workout') {
    return [
      { id: 'default', label: 'پیش‌فرض' },
      { id: 'title', label: 'نام (الف تا ی)' },
      { id: 'days', label: 'بیشترین روز' },
    ]
  }
  if (bankKind === 'diet') {
    return [
      { id: 'default', label: 'پیش‌فرض' },
      { id: 'kcalAsc', label: 'کمترین کالری' },
      { id: 'kcalDesc', label: 'بیشترین کالری' },
      { id: 'protein', label: 'بیشترین پروتئین' },
    ]
  }
  if (bankKind === 'supplement') {
    return [
      { id: 'default', label: 'پیش‌فرض' },
      { id: 'name', label: 'نام (الف تا ی)' },
    ]
  }
  return [
    { id: 'default', label: 'پیش‌فرض' },
    { id: 'title', label: 'نام (الف تا ی)' },
  ]
}

export function CoachBankHeaderActions({
  bankKind,
  workoutSubTab,
  kind,
  view,
  setView,
  openExerciseDesigner,
  openDesigner,
  openDietDesigner,
  openStackDesigner,
  openBundleDesigner,
}) {
  if (bankKind === 'workout') {
    if (workoutSubTab === 'exercises') {
      return (
        <button
          type="button"
          onClick={() => openExerciseDesigner('create')}
          className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
        >
          <Icon name="plus" size={15} />
          <span>ثبت حرکت و گیف اختصاصی</span>
        </button>
      )
    }
    return (
      <button
        type="button"
        onClick={() => openDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی روتین تمرینی جدید</span>
      </button>
    )
  }
  if (bankKind === 'diet') {
    return (
      <button
        type="button"
        onClick={() => openDietDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی رژیم غذایی جدید</span>
      </button>
    )
  }
  if (bankKind === 'supplement') {
    return (
      <button
        type="button"
        onClick={() => openStackDesigner('create')}
        className={`bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md sm:w-auto ${kind.accent.solid}`}
      >
        <Icon name="plus" size={15} />
        <span>طراحی استک مکمل جدید</span>
      </button>
    )
  }
  if (bankKind === 'bundle') {
    return (
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        <div className="flex w-full items-center gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 sm:w-auto">
          {[
            { id: 'bundles', label: 'پکیج‌های جامع ۳۶۰°', icon: 'rocket' },
            { id: 'compare', label: 'مقایسه هوشمند برنامه‌ها', icon: 'chart' },
          ].map(item => {
            const isView = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-pressed={isView}
                className={`bank-lift flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[11px] font-bold sm:flex-none ${
                  isView
                    ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-sm ring-2 ring-indigo-500/30'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={item.icon} size={14} className={isView ? 'text-indigo-500' : 'text-[var(--label-3)]'} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
        {view === 'bundles' && (
          <button
            type="button"
            onClick={() => openBundleDesigner('create')}
            className="bank-lift inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 text-xs font-black text-white shadow-md shadow-indigo-600/25 sm:w-auto"
          >
            <Icon name="plus" size={15} />
            <span>ساخت پکیج جدید</span>
          </button>
        )}
      </div>
    )
  }
  return null
}
