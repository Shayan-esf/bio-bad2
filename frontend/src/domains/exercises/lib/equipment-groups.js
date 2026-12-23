// Curated grouping and ordering for the exercise equipment filter sheet.
// Free weights (barbell, dumbbell, etc.) lead so lifters reach primary gear first.

export const EQUIPMENT_GROUPS = [
  {
    id: 'free-weights',
    titleFa: 'هالتر و وزنه‌های آزاد',
    titleEn: 'Barbells & Free Weights',
    items: [
      'barbell',
      'ez barbell',
      'olympic barbell',
      'trap bar',
      'dumbbell',
      'kettlebell',
      'weight plate',
      'weighted',
      'landmine',
      'clubbell',
      'macebell',
    ],
  },
  {
    id: 'machines-cable',
    titleFa: 'دستگاه‌ها و سیم‌کش',
    titleEn: 'Machines & Cable',
    items: [
      'cable',
      'smith machine',
      'leverage machine',
      'sled machine',
      'assisted',
    ],
  },
  {
    id: 'bodyweight-accessories',
    titleFa: 'وزن بدن و کش',
    titleEn: 'Body Weight & Bands',
    items: [
      'body weight',
      'pull-up bar',
      'bench',
      'suspension trainer',
      'band',
      'resistance band',
    ],
  },
  {
    id: 'cardio',
    titleFa: 'هوازی و کاردیو',
    titleEn: 'Cardio',
    items: [
      'elliptical machine',
      'stationary bike',
      'skierg machine',
      'stepmill machine',
      'upper body ergometer',
    ],
  },
  {
    id: 'other',
    titleFa: 'سایر تجهیزات',
    titleEn: 'Other Equipment',
    items: [
      'medicine ball',
      'stability ball',
      'bosu ball',
      'sandbag',
      'rope',
      'roller',
      'wheel roller',
      'tire',
      'hammer',
    ],
  },
]

const GROUP_INDEX = new Map()
const ITEM_ORDER = new Map()
EQUIPMENT_GROUPS.forEach((group, gIdx) => {
  group.items.forEach((item, iIdx) => {
    GROUP_INDEX.set(item, gIdx)
    ITEM_ORDER.set(item, iIdx)
  })
})

/**
 * Groups an equipment list into curated sections preserving priority order.
 * Any equipment string not listed explicitly lands in the "other" group.
 * Empty groups are omitted.
 */
export function groupEquipment(equipmentList) {
  const buckets = EQUIPMENT_GROUPS.map(g => ({ ...g, items: [] }))
  const otherIdx = buckets.length - 1

  for (const eq of equipmentList) {
    const idx = GROUP_INDEX.has(eq) ? GROUP_INDEX.get(eq) : otherIdx
    buckets[idx].items.push(eq)
  }

  return buckets
    .map(b => ({
      ...b,
      items: b.items.sort((a, c) => {
        const ao = ITEM_ORDER.has(a) ? ITEM_ORDER.get(a) : 999
        const co = ITEM_ORDER.has(c) ? ITEM_ORDER.get(c) : 999
        return ao - co
      }),
    }))
    .filter(b => b.items.length > 0)
}
