export function recentWeightComparison(list, today) {
  const cutoff = days => {
    const date = new Date(today + 'T12:00:00')
    date.setDate(date.getDate() - days)
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-')
  }
  const recentFrom = cutoff(6)
  const previousFrom = cutoff(13)
  const recent = list.filter(entry => entry.d >= recentFrom && entry.d <= today)
  const previous = list.filter(entry => entry.d >= previousFrom && entry.d < recentFrom)
  const average = entries => entries.length ? entries.reduce((sum, entry) => sum + Number(entry.w), 0) / entries.length : null
  return { current: average(recent), previous: average(previous), recentCount: recent.length, previousCount: previous.length }
}
