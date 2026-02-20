import type { TheftDashboardData } from "@/types/theft.types";

export const theftService = {
  getDashboardData: async (): Promise<TheftDashboardData> => {
    const response = await fetch("/data/theft-detection.json");
    return response.json();
  },
};
