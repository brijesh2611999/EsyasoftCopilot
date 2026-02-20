import { Container, Text, Grid } from "@mantine/core";
import { TfiReload } from "react-icons/tfi";

import DashboardPageLayout from "@/layouts/DashboardPageLayout";
import {
  ForecastStatsCard,
  DailyMapeChart,
  ModelComparisonChart,
} from "./components";
import { forecastingService } from "@/services/forecastingService";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function LoadForecastingPage() {
  const { data, loading, error } = useDashboardData(
    () => forecastingService.getDashboardData(),
    "Failed to load forecasting data",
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
      title="Load Forecasting – Real time analytics"
      icon={<TfiReload size={20} />}
      loading={loading}
    >
      {data && (
        <Grid gutter="lg">
          {/* Left Column: Stats and Info */}
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Grid gutter="md">
              <Grid.Col span={6}>
                <ForecastStatsCard
                  title="Mape"
                  value={data.stats.mape}
                  subtitle={data.stats.date}
                  liveValue={data.stats.liveMape}
                  liveLabel="Live Mape"
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <ForecastStatsCard
                  title="RMSE"
                  value={data.stats.rmse}
                  subtitle={data.stats.date}
                  liveValue={data.stats.liveRmse}
                  liveLabel="Live RMSE"
                />
              </Grid.Col>
              <Grid.Col span={12}>
                <ForecastStatsCard
                  title="No of Blocks"
                  value={data.stats.noOfBlocks}
                />
              </Grid.Col>
            </Grid>
          </Grid.Col>

          {/* Right Column: Daily Mape Chart */}
          <Grid.Col span={{ base: 12, md: 8 }}>
            <DailyMapeChart data={data.dailyMape} />
          </Grid.Col>

          {/* Bottom Row: Model Comparison Chart */}
          <Grid.Col span={12}>
            <ModelComparisonChart data={data.comparison} />
          </Grid.Col>
        </Grid>
      )}
    </DashboardPageLayout>
  );
}
