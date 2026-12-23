import { api } from '@shared/api/api.js'

/**
 * Compute server-authoritative BMR, TDEE, target calories, and macro split.
 * @param {{ weightKg?: number, heightCm?: number, age?: number, birthDate?: string, gender?: string, activity?: string, goal?: string }} input
 * @returns {Promise<object>}
 */
export async function calculateServerTdee(input) {
  return api('/api/diet/tools/tdee', {
    method: 'POST',
    body: JSON.stringify(input || {}),
  })
}
