import { useState, useEffect } from "react";

import { UseDashboardDataResult } from "@/types/common.types";

/**
 * Custom hook to handle common dashboard data fetching logic.
 * @param fetchFn The service function that fetches the dashboard data.
 * @param errorMessage Default error message to show if fetching fails.
 */
export function useDashboardData<T>(
  fetchFn: () => Promise<T>,
  errorMessage: string = "Failed to load dashboard data",
): UseDashboardDataResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      console.error(`Dashboard fetch error:`, err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refresh: fetchData,
  };
}
