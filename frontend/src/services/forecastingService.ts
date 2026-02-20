import type { ForecastDashboardData } from "@/types/forecasting.types";

export const forecastingService = {
  getDashboardData: async (): Promise<ForecastDashboardData> => {
    const response = await fetch("/data/load-forecasting.json");
    return response.json();
  },
};
