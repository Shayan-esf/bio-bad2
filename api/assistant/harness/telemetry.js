/* Telemetry, TTFT, and Latency Tracker for AI Assistant Harness.
 * Tracks Time To First Token, round-trip latency, estimated tokens,
 * cache hit rate, and provider error stats across a rolling circular buffer.
 */

export class AssistantTelemetry {
  constructor(options = {}) {
    this.bufferSize = options.bufferSize || 100;
    this.history = [];
    this.totalRequests = 0;
    this.cacheHits = 0;
    this.shieldBlocks = 0;
    this.reflexions = 0;
  }

  record(event) {
    this.totalRequests++;
    if (event.cacheHit) this.cacheHits++;
    if (event.shieldBlocked) this.shieldBlocks++;
    if (event.reflexionTriggered) this.reflexions++;

    const entry = {
      id: 'req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString(),
      provider: event.provider || 'unknown',
      modelId: event.modelId || null,
      totalLatencyMs: Math.round(event.totalLatencyMs || 0),
      ttftMs: event.ttftMs ? Math.round(event.ttftMs) : null,
      tokensInEst: Math.round((event.promptLength || 0) / 4),
      tokensOutEst: Math.round((event.replyLength || 0) / 4),
      cacheHit: !!event.cacheHit,
      shieldBlocked: !!event.shieldBlocked,
      reflexionTriggered: !!event.reflexionTriggered,
      success: event.success !== false,
      error: event.error || null
    };

    this.history.push(entry);
    if (this.history.length > this.bufferSize) {
      this.history.shift();
    }

    return entry;
  }

  getReport() {
    const total = this.totalRequests;
    const history = this.history;

    const latencies = history.map(h => h.totalLatencyMs).filter(n => n > 0).sort((a, b) => a - b);
    const avgLatency = latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;
    const p95Latency = latencies.length > 0 ? latencies[Math.floor(latencies.length * 0.95)] : 0;

    const ttfts = history.map(h => h.ttftMs).filter(n => n !== null && n > 0);
    const avgTtft = ttfts.length > 0 ? Math.round(ttfts.reduce((a, b) => a + b, 0) / ttfts.length) : null;

    // Per-provider counts
    const providers = {};
    for (const h of history) {
      providers[h.provider] = (providers[h.provider] || 0) + 1;
    }

    return {
      totalRequests: total,
      bufferSamples: history.length,
      cacheHits: this.cacheHits,
      cacheHitRate: total > 0 ? Math.round((this.cacheHits / total) * 100) : 0,
      shieldBlocks: this.shieldBlocks,
      reflexions: this.reflexions,
      performance: {
        avgLatencyMs: avgLatency,
        p95LatencyMs: p95Latency,
        avgTtftMs: avgTtft
      },
      providers,
      recentRequests: history.slice(-10).reverse()
    };
  }

  clear() {
    this.history = [];
    this.totalRequests = 0;
    this.cacheHits = 0;
    this.shieldBlocks = 0;
    this.reflexions = 0;
  }
}

export const assistantTelemetry = new AssistantTelemetry();
