/**
 * Calculates the polling interval for health checks based on consecutive failures.
 *
 * - If fewer than 3 consecutive failures: returns 30 seconds (base interval)
 * - If 3 or more consecutive failures: applies exponential backoff
 *   doubling from 30s for each failure beyond 3, capped at 120 seconds
 *
 * @param consecutiveFailures - Number of consecutive health check failures
 * @returns Poll interval in milliseconds (30_000 to 120_000)
 */
export function calculatePollInterval(consecutiveFailures: number): number {
  if (consecutiveFailures < 3) {
    return 30_000;
  }

  return Math.min(30_000 * Math.pow(2, consecutiveFailures - 3), 120_000);
}
