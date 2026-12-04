import { createDocumentStore } from '../../store/document.js';

export function medicationIntakeStore(dataDir) {
  return createDocumentStore({
    dataDir, prefix: 'medication-intake', mode: 0o600, indent: null,
    shape: value => value && typeof value === 'object' && !Array.isArray(value) ? value : {},
  });
}
