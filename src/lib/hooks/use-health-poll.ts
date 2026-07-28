"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getHealth } from "@/lib/api-client";
import { calculatePollInterval } from "@/lib/utils/health-backoff";

export type HealthStatus = "healthy" | "unhealthy" | "unknown";

interface UseHealthPollReturn {
  status: HealthStatus;
  consecutiveFailures: number;
}

/**
 * Custom hook that polls the backend health endpoint with exponential backoff.
 *
 * - Polls GET /health every 30 seconds initially
 * - On success: sets status to "healthy", resets failures and interval
 * - On failure: sets status to "unhealthy", increments failures
 * - After 3 consecutive failures: applies exponential backoff (up to 120s)
 */
export function useHealthPoll(): UseHealthPollReturn {
  const [status, setStatus] = useState<HealthStatus>("unknown");
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const failuresRef = useRef(0);

  const clearExistingInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const pollHealth = useCallback(async () => {
    try {
      const response = await getHealth();
      if (response.status === "healthy") {
        setStatus("healthy");
        failuresRef.current = 0;
        setConsecutiveFailures(0);
        // Reset interval to base if we were in backoff
        clearExistingInterval();
        intervalRef.current = setInterval(pollHealth, 30_000);
      } else {
        // Non-healthy status from the API
        failuresRef.current += 1;
        setConsecutiveFailures(failuresRef.current);
        setStatus("unhealthy");
        // Recalculate interval
        const newInterval = calculatePollInterval(failuresRef.current);
        clearExistingInterval();
        intervalRef.current = setInterval(pollHealth, newInterval);
      }
    } catch {
      // Network error or non-200 response
      failuresRef.current += 1;
      setConsecutiveFailures(failuresRef.current);
      setStatus("unhealthy");
      // Recalculate interval with backoff
      const newInterval = calculatePollInterval(failuresRef.current);
      clearExistingInterval();
      intervalRef.current = setInterval(pollHealth, newInterval);
    }
  }, [clearExistingInterval]);

  useEffect(() => {
    // Initial poll immediately on mount
    pollHealth();

    // Set up the initial interval
    intervalRef.current = setInterval(pollHealth, 30_000);

    // Cleanup on unmount
    return () => {
      clearExistingInterval();
    };
  }, [pollHealth, clearExistingInterval]);

  return { status, consecutiveFailures };
}
