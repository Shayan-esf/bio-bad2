/**
 * Frontend Client for Weekly Diet & Nutrition Regimen Backend Endpoints (/api/diet/*)
 */

import { api } from '@shared/api/api.js'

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
export async function saveDietPlan(planData, targetUserId = null) {
  if (!planData || typeof planData !== 'object') {
    return { ok: false, error: 'invalid plan data' }
  }
  try {
    const payload = targetUserId ? { ...planData, targetUserId } : planData
    return await api('/api/diet/plan', {
      method: 'POST',
      body: JSON.stringify(payload)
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

/**
 * Fetches all public/general system diet templates.
 */
export async function fetchDietTemplates() {
  try {
    return await api('/api/diet/templates', { method: 'GET' })
  } catch (err) {
    console.warn('[diet-api] fetchDietTemplates failed:', err.message)
    return { ok: false, error: err.message, templates: [] }
  }
}

/**
 * Fetches general diet templates for admin.
 */
export async function fetchAdminDietTemplates() {
  try {
    return await api('/api/admin/diet-templates', { method: 'GET' })
  } catch (err) {
    console.warn('[diet-api] fetchAdminDietTemplates failed:', err.message)
    return { ok: false, error: err.message, templates: [] }
  }
}

/**
 * Creates or updates a general diet template (Admin).
 */
export async function saveAdminDietTemplate(template) {
  if (!template || typeof template !== 'object') {
    return { ok: false, error: 'invalid template data' }
  }
  try {
    return await api('/api/admin/diet-templates', {
      method: 'POST',
      body: JSON.stringify({ template })
    })
  } catch (err) {
    console.warn('[diet-api] saveAdminDietTemplate failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Deletes a general diet template (Admin).
 */
export async function deleteAdminDietTemplate(id) {
  if (!id) return { ok: false, error: 'id required' }
  try {
    return await api('/api/admin/diet-templates/delete', {
      method: 'POST',
      body: JSON.stringify({ id })
    })
  } catch (err) {
    console.warn('[diet-api] deleteAdminDietTemplate failed:', err.message)
    return { ok: false, error: err.message }
  }
}

