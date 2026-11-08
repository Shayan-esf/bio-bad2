/**
 * Frontend client for the public supplement-stack bank (/api/supplement/stacks and the admin
 * family). Mirrors diet-api.js: a failed call answers { ok: false } so the bank can fall back
 * to the shipped seeds instead of rendering an error wall.
 */

import { api } from '@shared/api/api.js'

export async function fetchSupplementStacks() {
  try {
    return await api('/api/supplement/stacks', { method: 'GET' })
  } catch (err) {
    console.warn('[supplement-api] fetchSupplementStacks failed:', err.message)
    return { ok: false, error: err.message, stacks: [] }
  }
}

export async function fetchAdminSupplementStacks() {
  try {
    return await api('/api/admin/supplement-stacks', { method: 'GET' })
  } catch (err) {
    console.warn('[supplement-api] fetchAdminSupplementStacks failed:', err.message)
    return { ok: false, error: err.message, stacks: [] }
  }
}

export async function saveAdminSupplementStack(stack) {
  if (!stack || typeof stack !== 'object') {
    return { ok: false, error: 'invalid stack data' }
  }
  try {
    return await api('/api/admin/supplement-stacks', {
      method: 'POST',
      body: JSON.stringify({ stack })
    })
  } catch (err) {
    console.warn('[supplement-api] saveAdminSupplementStack failed:', err.message)
    return { ok: false, error: err.message }
  }
}

export async function deleteAdminSupplementStack(id) {
  if (!id) return { ok: false, error: 'id required' }
  try {
    return await api('/api/admin/supplement-stacks/delete', {
      method: 'POST',
      body: JSON.stringify({ id })
    })
  } catch (err) {
    console.warn('[supplement-api] deleteAdminSupplementStack failed:', err.message)
    return { ok: false, error: err.message }
  }
}