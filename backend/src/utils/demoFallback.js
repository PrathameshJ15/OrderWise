/**
 * Shared guard for offline in-memory demoStore fallbacks.
 * Disabled by default so real database/service failures are never silently
 * masked in production or during automated tests.
 */
function isDemoFallbackEnabled() {
  return process.env.DEMO_OFFLINE_FALLBACK === 'true';
}

module.exports = { isDemoFallbackEnabled };
