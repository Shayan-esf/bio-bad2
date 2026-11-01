import { muscleWeightsOf } from '@domains/exercises/lib/muscles.js'

export const trainedBy = ex => { const weights = muscleWeightsOf(ex); return slug => weights[slug] !== 0 }
