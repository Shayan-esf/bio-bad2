/* Iranian pharmaceutical brand aliases — merged lookup Map. */
import { BRAND_ALIASES_A } from './brand-aliases-a.js';
import { BRAND_ALIASES_B } from './brand-aliases-b.js';

export const medicationBrands = new Map([...BRAND_ALIASES_A, ...BRAND_ALIASES_B]);
