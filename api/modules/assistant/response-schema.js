/* Unified Response Envelope & Structured Block Normalizer for AI Assistant.
 * Guarantees every assistant turn can carry structured blocks (KPIs, tables,
 * comparison bars, callouts, checklists, timelines), multi-step stages,
 * multiple actions, source citations, and explicit data confidence/gaps.
 */

const ALLOWED_KINDS = new Set(['answer', 'plan', 'report', 'coaching_flow', 'swap', 'safety_notice']);
const ALLOWED_BLOCK_TYPES = new Set(['kpi_grid', 'table', 'comparison_bars', 'callout', 'checklist', 'timeline', 'text']);
const ALLOWED_CONFIDENCE = new Set(['high', 'medium', 'low']);

function sanitizeBlock(block) {
  if (!block || typeof block !== 'object') return null;
  if (!ALLOWED_BLOCK_TYPES.has(block.type)) return null;

  switch (block.type) {
    case 'kpi_grid': {
      const items = Array.isArray(block.items) ? block.items.filter(i => i && i.label != null && i.value != null).slice(0, 8) : [];
      return items.length ? { type: 'kpi_grid', title: block.title || null, items } : null;
    }
    case 'table': {
      const columns = Array.isArray(block.columns) ? block.columns.map(c => String(c)).slice(0, 8) : [];
      const rows = Array.isArray(block.rows)
        ? block.rows.filter(r => Array.isArray(r)).map(r => r.map(cell => String(cell ?? '')).slice(0, columns.length || 8)).slice(0, 30)
        : [];
      return columns.length && rows.length ? { type: 'table', title: block.title || null, columns, rows } : null;
    }
    case 'comparison_bars': {
      const items = Array.isArray(block.items)
        ? block.items.filter(i => i && i.label != null && Number.isFinite(Number(i.value))).slice(0, 12)
        : [];
      return items.length ? { type: 'comparison_bars', title: block.title || null, unit: block.unit || '', items } : null;
    }
    case 'callout': {
      const text = String(block.text || '').trim();
      if (!text) return null;
      const tone = ['warn', 'tip', 'data_gap', 'info'].includes(block.tone) ? block.tone : 'info';
      return { type: 'callout', tone, title: block.title || null, text };
    }
    case 'checklist': {
      const items = Array.isArray(block.items)
        ? block.items.map(i => (typeof i === 'string' ? { text: i, done: false } : i)).filter(i => i?.text).slice(0, 12)
        : [];
      return items.length ? { type: 'checklist', title: block.title || null, items } : null;
    }
    case 'timeline': {
      const items = Array.isArray(block.items) ? block.items.filter(i => i && i.label).slice(0, 12) : [];
      return items.length ? { type: 'timeline', title: block.title || null, items } : null;
    }
    case 'text': {
      const text = String(block.text || '').trim();
      return text ? { type: 'text', title: block.title || null, text } : null;
    }
    default:
      return null;
  }
}

export function sanitizeStage(stage, idx = 0) {
  if (!stage || typeof stage !== 'object') return null;
  const title = String(stage.title || '').trim();
  if (!title) return null;
  const blocks = Array.isArray(stage.blocks) ? stage.blocks.map(sanitizeBlock).filter(Boolean) : [];
  return {
    id: String(stage.id || `stage_${idx + 1}`),
    title,
    summary: stage.summary ? String(stage.summary).trim() : null,
    status: ['pending', 'in_progress', 'done'].includes(stage.status) ? stage.status : 'done',
    blocks
  };
}

/**
 * Extracts a short one-sentence summary from raw markdown reply text.
 */
export function extractSummary(reply) {
  const clean = String(reply || '')
    .replace(/^#+\s+/gm, '')
    .replace(/\*\*/g, '')
    .trim();
  if (!clean) return '';
  const firstLine = clean.split('\n').map(l => l.trim()).find(Boolean) || '';
  return firstLine.length > 180 ? `${firstLine.slice(0, 177).trim()}…` : firstLine;
}

/**
 * Builds a normalized response envelope while preserving all legacy fields
 * (`reply`, `metrics`, `suggestions`, `exercises`, `action`).
 */
export function buildResponseEnvelope({
  kind = 'answer',
  reply = '',
  summary = null,
  confidence = null,
  sources = [],
  stages = [],
  blocks = [],
  report = null,
  exercises = [],
  metrics = [],
  action = null,
  actions = [],
  suggestions = [],
  guardrailAlerts = null
} = {}) {
  const normalizedKind = ALLOWED_KINDS.has(kind) ? kind : 'answer';
  const normalizedBlocks = (Array.isArray(blocks) ? blocks : []).map(sanitizeBlock).filter(Boolean);
  const normalizedStages = (Array.isArray(stages) ? stages : []).map((s, i) => sanitizeStage(s, i)).filter(Boolean);
  const normalizedActions = [
    ...(Array.isArray(actions) ? actions : []),
    ...(action ? [action] : [])
  ].filter((a, idx, arr) => a && a.label && arr.findIndex(x => x?.label === a.label && x?.type === a.type && x?.route === a.route) === idx);

  const normalizedConfidence = confidence && typeof confidence === 'object'
    ? {
        level: ALLOWED_CONFIDENCE.has(confidence.level) ? confidence.level : 'medium',
        dataGaps: Array.isArray(confidence.dataGaps) ? confidence.dataGaps.map(String).filter(Boolean).slice(0, 6) : []
      }
    : { level: 'medium', dataGaps: [] };

  return {
    kind: normalizedKind,
    summary: summary || extractSummary(reply),
    confidence: normalizedConfidence,
    sources: Array.isArray(sources) ? sources.filter(s => s && s.label).slice(0, 8) : [],
    stages: normalizedStages,
    blocks: normalizedBlocks,
    report: report && typeof report === 'object' ? report : null,
    exercises: Array.isArray(exercises) ? exercises : [],
    metrics: Array.isArray(metrics) ? metrics : [],
    action: normalizedActions[0] || null,
    actions: normalizedActions.slice(0, 5),
    suggestions: Array.isArray(suggestions) ? suggestions.slice(0, 3) : [],
    guardrailAlerts: guardrailAlerts?.length ? guardrailAlerts : null
  };
}
