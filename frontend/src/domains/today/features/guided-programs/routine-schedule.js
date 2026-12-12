// A gentle starting schedule; dates follow the user's local calendar.
export const ROUTINE_DAY_OFFSETS = [0, 2, 4, 7]

export function buildRoutineSchedule(start = new Date()) {
  const initial = new Date(start)
  if (Number.isNaN(initial.getTime())) return []
  initial.setHours(12, 0, 0, 0)
  const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' })
  return ROUTINE_DAY_OFFSETS.map((offset, index) => {
    const date = new Date(initial)
    date.setDate(initial.getDate() + offset)
    return { offset, index, label: formatter.format(date) }
  })
}
