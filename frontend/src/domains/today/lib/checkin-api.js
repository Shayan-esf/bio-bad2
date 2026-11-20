/**
 * Frontend Client for Weekly Athlete Check-ins (/api/checkins)
 */

import { api } from '@shared/api/api.js'

export async function fetchCheckins(traineeId = null) {
  try {
    const q = traineeId ? `?traineeId=${encodeURIComponent(traineeId)}` : ''
    return await api(`/api/checkins${q}`, { method: 'GET' })
  } catch (err) {
    console.warn('[checkin-api] fetchCheckins failed:', err.message)
    return { ok: false, error: err.message, checkins: [] }
  }
}

export async function submitCheckin(checkinData, targetUserId = null) {
  if (!checkinData || typeof checkinData !== 'object') {
    return { ok: false, error: 'invalid checkin data' }
  }
  try {
    const payload = targetUserId ? { ...checkinData, targetUserId } : checkinData
    return await api('/api/checkins', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch (err) {
    console.warn('[checkin-api] submitCheckin failed:', err.message)
    return { ok: false, error: err.message }
  }
}

export async function reviewCheckin(targetUserId, checkinId, feedbackData) {
  if (!targetUserId || !checkinId) {
    return { ok: false, error: 'targetUserId and checkinId required' }
  }
  try {
    return await api('/api/checkins/review', {
      method: 'POST',
      body: JSON.stringify({
        targetUserId,
        checkinId,
        ...feedbackData,
      }),
    })
  } catch (err) {
    console.warn('[checkin-api] reviewCheckin failed:', err.message)
    return { ok: false, error: err.message }
  }
}

export async function saveCoachDirective(targetUserId, directiveData) {
  if (!targetUserId) {
    return { ok: false, error: 'targetUserId required' }
  }
  try {
    return await api('/api/checkins/directive', {
      method: 'POST',
      body: JSON.stringify({
        targetUserId,
        ...directiveData,
      }),
    })
  } catch (err) {
    console.warn('[checkin-api] saveCoachDirective failed:', err.message)
    return { ok: false, error: err.message }
  }
}

export async function saveSolarProgram(targetUserId, programData) {
  if (!targetUserId) {
    return { ok: false, error: 'targetUserId required' }
  }
  try {
    return await api('/api/checkins/solar-program', {
      method: 'POST',
      body: JSON.stringify({
        targetUserId,
        ...programData,
      }),
    })
  } catch (err) {
    console.warn('[checkin-api] saveSolarProgram failed:', err.message)
    return { ok: false, error: err.message }
  }
}

