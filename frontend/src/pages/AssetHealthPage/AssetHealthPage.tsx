import { Container, Text, Grid, Stack, Box } from "@mantine/core";
import { FiRefreshCw } from "react-icons/fi";

import DashboardPageLayout from "@/layouts/DashboardPageLayout";
import {
  AssetHealthStatsCard,
  RiskBandDistribution,
  AlertSummary,
  AssetAgingOverview,
  AssetNetworkMap,
} from "./components";
import { assetHealthService } from "@/services/assetHealthService";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function AssetHealthPage() {
  const { data, loading, error } = useDashboardData(
    () => assetHealthService.getDashboardData(),
    "Failed to load asset health dashboard data",
  );

  if (error) {
    return (
      <Container size="xl" py="xl">
        <Text c="red">{error}</Text>
      </Container>
    );
  }

  return (
    <DashboardPageLayout
      title="Asset Health Overview"
      icon={<FiRefreshCw size={20} />}
      loading={loading}
    >
      {data && (
        <Stack gap="lg">
          <Grid gutter="lg">
            {/* Left Column: Stats and Charts */}
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Stack gap="lg">
                <AssetHealthStatsCard stats={data.stats} />
                <Grid gutter="md">
                  <Grid.Col span={{ base: 12, sm: 7 }}>
                    <RiskBandDistribution data={data.riskDistribution} />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 5 }}>
                    <AlertSummary
                      alerts={data.alerts}
                      activeAlerts={data.activeAlerts}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Grid.Col>

            {/* Right Column: Asset Aging */}
            <Grid.Col span={{ base: 12, md: 7 }}>
              <AssetAgingOverview assets={data.agingAssets} />
            </Grid.Col>
          </Grid>

          {/* Bottom Row: Network Map */}
          <Box>
            <AssetNetworkMap locations={data.mapLocations} />
          </Box>
        </Stack>
      )}
    </DashboardPageLayout>
  );
}
