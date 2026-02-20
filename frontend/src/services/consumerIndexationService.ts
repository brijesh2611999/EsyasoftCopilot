import type { IndexationDashboardData } from "@/types/consumers.types";

export const consumerIndexationService = {
  getDashboardData: async (): Promise<IndexationDashboardData> => {
    const response = await fetch("/data/consumer-indexation.json");
    return response.json();
  },
};
