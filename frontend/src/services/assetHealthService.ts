import type { AssetHealthData } from "@/types/assets.types";

export const assetHealthService = {
  getDashboardData: async (): Promise<AssetHealthData> => {
    const response = await fetch("/data/asset-health.json");
    return response.json();
  },
};
