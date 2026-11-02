/* Circuit Breaker & Health Tracking Harness for AI Assistant Providers.
 * Prevents cascading timeouts and provides instant, zero-latency failover
 * across Gemini, TokenHarbor, and Local Biometric engines.
 */
import { log } from '../../kernel/log.js';

export const CircuitState = {
  CLOSED: 'CLOSED',       // Normal operation: requests allowed
  OPEN: 'OPEN',           // Tripped: fail fast without attempting network calls
  HALF_OPEN: 'HALF_OPEN'  // Probe trial: allow single request to test recovery
};

export class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 3;
    this.resetTimeoutMs = options.resetTimeoutMs || 30000; // 30s probe cooldown
    this.providers = new Map();
  }

  _getProviderState(key) {
    if (!this.providers.has(key)) {
      this.providers.set(key, {
        state: CircuitState.CLOSED,
        failureCount: 0,
        successCount: 0,
        consecutiveFailures: 0,
        lastFailureTime: null,
        lastSuccessTime: null,
        lastError: null
      });
    }
    return this.providers.get(key);
  }

  /**
   * Determines if a request to the provider is permitted.
   */
  canExecute(key) {
    const entry = this._getProviderState(key);

    if (entry.state === CircuitState.CLOSED) {
      return true;
    }

    if (entry.state === CircuitState.OPEN) {
      const now = Date.now();
      // Check if cooldown has elapsed to enter HALF_OPEN probe state
      if (entry.lastFailureTime && now - entry.lastFailureTime >= this.resetTimeoutMs) {
        entry.state = CircuitState.HALF_OPEN;
        log.info(`[circuit-breaker] Provider ${key} transitioned to HALF_OPEN (probing recovery)`);
        return true;
      }
      return false;
    }

    if (entry.state === CircuitState.HALF_OPEN) {
      // Allow probe request
      return true;
    }

    return true;
  }

  /**
   * Records a successful execution and resets breaker to CLOSED.
   */
  recordSuccess(key) {
    const entry = this._getProviderState(key);
    entry.successCount++;
    entry.consecutiveFailures = 0;
    entry.lastSuccessTime = Date.now();

    if (entry.state !== CircuitState.CLOSED) {
      log.info(`[circuit-breaker] Provider ${key} recovered -> CLOSED`);
      entry.state = CircuitState.CLOSED;
      entry.failureCount = 0;
    }
  }

  /**
   * Records a failed execution and trips breaker if threshold is exceeded.
   */
  recordFailure(key, error) {
    const errMsg = String(error?.message || error || '');
    // Model not found (404) or client naming issue is a configuration error, not a network/provider outage
    if (errMsg.includes('404') || errMsg.includes('not a valid model name') || errMsg.includes('model_not_found')) {
      log.warn(`[circuit-breaker] Ignoring non-fatal model error for ${key}: ${errMsg}`);
      return;
    }

    const entry = this._getProviderState(key);
    entry.failureCount++;
    entry.consecutiveFailures++;
    entry.lastFailureTime = Date.now();
    entry.lastError = error?.message || String(error);

    if (entry.state === CircuitState.HALF_OPEN) {
      // Probe failed -> trip back to OPEN immediately
      entry.state = CircuitState.OPEN;
      log.warn(`[circuit-breaker] Probe failed for ${key} -> returning to OPEN`);
    } else if (entry.consecutiveFailures >= this.failureThreshold) {
      entry.state = CircuitState.OPEN;
      log.warn(`[circuit-breaker] Provider ${key} tripped -> OPEN (${entry.consecutiveFailures} consecutive failures)`);
    }
  }

  /**
   * Returns current health metrics for all providers
   */
  getMetrics() {
    const report = {};
    for (const [key, val] of this.providers.entries()) {
      report[key] = {
        state: val.state,
        consecutiveFailures: val.consecutiveFailures,
        totalSuccesses: val.successCount,
        totalFailures: val.failureCount,
        lastFailure: val.lastFailureTime ? new Date(val.lastFailureTime).toISOString() : null,
        lastSuccess: val.lastSuccessTime ? new Date(val.lastSuccessTime).toISOString() : null,
        lastError: val.lastError
      };
    }
    return report;
  }

  /**
   * Force resets a provider's state
   */
  reset(key) {
    if (this.providers.has(key)) {
      const entry = this.providers.get(key);
      entry.state = CircuitState.CLOSED;
      entry.consecutiveFailures = 0;
      entry.failureCount = 0;
      entry.lastError = null;
    }
  }
}

// Global default circuit breaker singleton
export const assistantCircuitBreaker = new CircuitBreaker();
