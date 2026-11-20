import { api } from '@shared/api/api.js'
import { SOLAR_PACKAGES } from '@domains/addons/lib/addons/addons-solar.js'

export const SOLAR_REQUEST_SERVICE = 'solar'
export const SOLAR_DIRECTORY_PATH = '/solar/services'

export function solarPackageById(id) {
  return SOLAR_PACKAGES.find(pkg => pkg.id === id) || null
}

// The request carries the price the roster showed when it was sent; the catalogue's current
// price is only a fallback for older requests. A zero/blank price is never trusted.
export function solarRequestPackage(request) {
  if (!request) return null
  const pkg = solarPackageById(request.packageId)
  if (!pkg) return null
  const price = Math.round(Number(request.price)) || 0
  return { ...pkg, priceToman: price > 0 ? price : pkg.priceToman, requestId: request.id || '' }
}

// The coach a trainee's solar page belongs to. An approved solar request wins over an older
// programme record, because the request is the relationship the admin/coach just accepted.
export function solarCoachOf({ request = null, program = null } = {}) {
  if (request?.status === 'approved' && (request.coachName || request.coachId)) {
    return {
      id: request.coachId || '',
      name: request.coachName || '',
      source: 'request',
      packageId: request.packageId || '',
      packageTitle: request.packageTitle || '',
    }
  }
  if (program?.coachName || program?.coachId) {
    return {
      id: program.coachId || '',
      name: program.coachName || '',
      source: 'program',
      packageId: program.packageId || '',
      packageTitle: '',
    }
  }
  return null
}

export function solarRequestStatus(request) {
  if (!request || request.dismissed) return 'none'
  if (request.status === 'approved' || request.status === 'pending' || request.status === 'rejected') return request.status
  return 'none'
}

export async function fetchSolarCoaches() {
  try {
    const res = await api('/api/coaches?solar=1')
    return Array.isArray(res?.coaches) ? res.coaches : []
  } catch {
    return []
  }
}

export async function fetchSolarCoach(id) {
  const res = await api(`/api/coaches/${encodeURIComponent(id)}?solar=1`)
  return res?.coach || null
}

export async function fetchMySolarRequest(userId = '') {
  const suffix = userId ? `&userId=${encodeURIComponent(userId)}` : ''
  try {
    const res = await api(`/api/coaches/my-request?service=${SOLAR_REQUEST_SERVICE}${suffix}`)
    return res?.request || null
  } catch {
    return null
  }
}

export async function submitSolarRequest({ coach, pkg, user = null, profile = null, note = '' }) {
  if (!coach?.id || !pkg?.id) return { ok: false, error: 'coach and package are required' }
  return api('/api/coaches/request', {
    method: 'POST',
    body: JSON.stringify({
      serviceType: SOLAR_REQUEST_SERVICE,
      coachId: coach.id,
      coachName: coach.name,
      packageId: pkg.id,
      packageTitle: pkg.label,
      price: pkg.priceToman,
      goal: 'پکیج سولار و مراقبت پوست',
      note: String(note || '').trim(),
      userId: user?.id || profile?.id || '',
      userName: profile?.fullName || user?.name || '',
      userPhone: profile?.phone || user?.phone || '',
    }),
  })
}
