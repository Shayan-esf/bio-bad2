/**
 * Frontend Client for Weekly Diet & Nutrition Regimen Backend Endpoints (/api/diet/*)
 */

import { api } from '../api/api.js'

/**
 * Fetches the user's active diet plan from the server.
 * Returns { ok: true, activePlanId, plans, plan } or { ok: false, error }.
 */
export async function fetchDietPlan() {
  try {
    return await api('/api/diet/plan', { method: 'GET' })
  } catch (err) {
    console.warn('[diet-api] fetchDietPlan failed:', err.message)
    return { ok: false, error: err.message, plan: null, plans: [] }
  }
}

/**
 * Saves or updates a diet plan on the server.
 */
export async function saveDietPlan(planData) {
  if (!planData || typeof planData !== 'object') {
    return { ok: false, error: 'invalid plan data' }
  }
  try {
    return await api('/api/diet/plan', {
      method: 'POST',
      body: JSON.stringify(planData)
    })
  } catch (err) {
    console.warn('[diet-api] saveDietPlan failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Deletes a diet plan or clears all plans on the server.
 */
export async function deleteDietPlan(planId) {
  try {
    const query = planId ? `?id=${encodeURIComponent(planId)}` : ''
    return await api(`/api/diet/plan${query}`, { method: 'DELETE' })
  } catch (err) {
    console.warn('[diet-api] deleteDietPlan failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Fetches the coach default diet template.
 */
export async function fetchDietTemplate() {
  try {
    return await api('/api/diet/template', { method: 'GET' })
  } catch (err) {
    console.warn('[diet-api] fetchDietTemplate failed:', err.message)
    return { ok: false, error: err.message }
  }
}
