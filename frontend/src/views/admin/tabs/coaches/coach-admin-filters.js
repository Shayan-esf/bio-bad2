// The two lists this tab filters are shaped the same way (a searchable coach list, two status
// queues of requests), so the predicates live here rather than in each hook.

export function filterCoaches(coaches, search, statusFilter) {
  return coaches.filter(c => {
    if (search.trim()) {
      const q = search.toLowerCase()
      const match = c.name?.toLowerCase().includes(q) || c.specialty?.toLowerCase().includes(q) || c.phone?.includes(q)
      if (!match) return false
    }
    if (statusFilter !== 'all' && c.status !== statusFilter) return false
    return true
  })
}

export function filterByStatus(list, statusFilter) {
  return list.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false
    return true
  })
}

export const pendingCount = list => list.filter(r => r.status === 'pending').length
