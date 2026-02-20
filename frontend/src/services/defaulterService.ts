import type { DefaulterDashboardData } from "@/types/defaulters.types";

export const defaulterService = {
  getDashboardData: async (): Promise<DefaulterDashboardData> => {
    const response = await fetch("/data/defaulter-analysis.json");
    return response.json();
  },
};
