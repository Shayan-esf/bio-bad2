/* Headless browser & automation environment integrity evaluator.
 *
 * Inspects the lightweight browser telemetry submitted during POST /api/client/attest
 * to catch Playwright, Puppeteer, Selenium, ChromeDriver, PhantomJS, and spoofed
 * non-browser runtimes attempting to solve PoW challenges.
 */

export function evaluateEnvProof(envProof, ua = '') {
  if (!envProof || typeof envProof !== 'object') {
    return { score: 20, hardHeadless: false, reasons: ['missing_env_proof'], quotaFactor: 0.7 };
  }

  const reasons = [];
  let score = 0;
  let hardHeadless = false;

  if (envProof.webdriver === true) {
    score += 90;
    hardHeadless = true;
    reasons.push('navigator_webdriver');
  }

  if (Array.isArray(envProof.automationGlobals) && envProof.automationGlobals.length > 0) {
    score += 95;
    hardHeadless = true;
    reasons.push('automation_globals');
  }

  const sw = Number(envProof.screenW) || 0;
  const sh = Number(envProof.screenH) || 0;
  if (sw <= 0 || sh <= 0) {
    score += 45;
    reasons.push('zero_screen');
  }

  const langs = Number(envProof.languages) || 0;
  if (langs <= 0) {
    score += 35;
    reasons.push('empty_languages');
  }

  const cores = Number(envProof.cores) || 0;
  if (cores <= 0 || cores > 256) {
    score += 20;
    reasons.push('invalid_cores');
  }

  // Platform vs User-Agent contradiction (e.g. Linux headless claiming Windows/iPhone)
  const plat = String(envProof.platform || '').toLowerCase();
  const lowUa = String(ua || '').toLowerCase();
  if (plat && lowUa) {
    if (lowUa.includes('windows') && (plat.includes('linux') || plat.includes('mac'))) {
      score += 40;
      reasons.push('platform_ua_mismatch');
    } else if (lowUa.includes('iphone') && (plat.includes('win') || plat.includes('linux'))) {
      score += 45;
      reasons.push('mobile_platform_mismatch');
    }
  }

  // Zero passive user interaction + instant attestation after boot raises mild suspicion
  const interactions = Number(envProof.interactions) || 0;
  const uptimeMs = Number(envProof.uptimeMs) || 0;
  if (interactions === 0 && uptimeMs > 10_000) {
    score += 15;
    reasons.push('zero_interaction');
  }

  const capped = Math.min(100, score);
  const quotaFactor = capped >= 50 ? 0.25 : capped >= 25 ? 0.5 : 1;
  return { score: capped, hardHeadless, reasons, quotaFactor };
}
