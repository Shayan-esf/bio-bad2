/* Tool Execution Harness Guard.
 * Enforces per-turn call caps, per-tool timeout deadlines, error containment,
 * and execution metrics without leaking sensitive errors to the LLM or user.
 */

const DEFAULT_TOOL_TIMEOUT_MS = 4000;
const DEFAULT_MAX_CALLS_PER_TURN = 6;

function withTimeout(promise, ms, label) {
  let timer = null;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`tool_timeout:${label}:${ms}ms`)), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

/**
 * Creates a scoped tool executor for a single assistant turn.
 * Tracks call count, total duration, failures, and blocks runaway tool loops.
 */
export function createGuardedToolExecutor({
  executeFn,
  context = {},
  maxCalls = DEFAULT_MAX_CALLS_PER_TURN,
  timeoutMs = DEFAULT_TOOL_TIMEOUT_MS
}) {
  const stats = {
    calls: 0,
    succeeded: 0,
    failed: 0,
    blocked: 0,
    totalMs: 0,
    byTool: {}
  };

  async function run(name, args = {}) {
    const toolName = String(name || '').trim();
    if (!toolName) {
      stats.blocked++;
      return { ok: false, error: 'نام ابزار نامعتبر است.' };
    }
    if (stats.calls >= maxCalls) {
      stats.blocked++;
      return { ok: false, error: `سقف فراخوانی ابزار در این نوبت (${maxCalls}) تکمیل شده است.` };
    }

    stats.calls++;
    const started = Date.now();
    const safeArgs = args && typeof args === 'object' && !Array.isArray(args) ? args : {};

    try {
      const result = await withTimeout(
        Promise.resolve(executeFn(toolName, safeArgs, context)),
        timeoutMs,
        toolName
      );
      const elapsed = Date.now() - started;
      stats.succeeded++;
      stats.totalMs += elapsed;
      stats.byTool[toolName] = (stats.byTool[toolName] || 0) + 1;
      return result;
    } catch (err) {
      const elapsed = Date.now() - started;
      stats.failed++;
      stats.totalMs += elapsed;
      stats.byTool[toolName] = (stats.byTool[toolName] || 0) + 1;
      const isTimeout = String(err?.message || '').startsWith('tool_timeout:');
      return {
        ok: false,
        error: isTimeout
          ? `زمان اجرای ابزار «${toolName}» به پایان رسید.`
          : `خطا در اجرای ابزار «${toolName}».`
      };
    }
  }

  return { run, getStats: () => ({ ...stats, byTool: { ...stats.byTool } }) };
}
