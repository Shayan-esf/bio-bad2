// The coach-panel module catalogue the access panel renders, derived from the sidebar itself so
// the two can never drift: every item NAV_GROUPS can show is listed here, in sidebar order.
//
// `core` marks the management core the panel never gates — the admin sees those rows so the panel
// mirrors the sidebar, but they stay on. Everything else is an add-on module an admin can toggle.
import { NAV_GROUPS } from '@views/coaching/coach-panel/coach-nav.js'
import { ALWAYS_ALLOWED_PAGES } from '@domains/coaching/lib/coach-access.js'

export const COACH_MODULES = NAV_GROUPS.flatMap(group =>
  group.items.map(item => ({
    id: item.page,
    label: item.label,
    icon: item.icon,
    group: group.caption,
    core: ALWAYS_ALLOWED_PAGES.includes(item.page),
  }))
)

export const COACH_GATEABLE_MODULES = COACH_MODULES.filter(m => !m.core)
export const COACH_CORE_MODULES = COACH_MODULES.filter(m => m.core)
export const COACH_GATEABLE_IDS = COACH_GATEABLE_MODULES.map(m => m.id)
export const COACH_MODULE_GROUPS = COACH_MODULES.map(m => m.group).filter((g, i, a) => a.indexOf(g) === i)

/** A full template over every gateable module; `offIds` are the ones to leave false. */
export function moduleTemplate({ on = true, offIds = [] } = {}) {
  return Object.fromEntries(COACH_GATEABLE_MODULES.map(m => [m.id, offIds.includes(m.id) ? false : on]))
}

// The panel's starting template: every gateable module on except the two opt-in services.
export const DEFAULT_TEMPLATE = moduleTemplate({ on: true, offIds: ['solar', 'gym'] })

export function countOn(features) {
  return COACH_GATEABLE_IDS.filter(id => features?.[id] === true).length
}

/** The gateable module ids a feature map turns on — used to summarise a pack. */
export function modulesOn(features) {
  return COACH_GATEABLE_MODULES.filter(m => features?.[m.id] === true)
}
