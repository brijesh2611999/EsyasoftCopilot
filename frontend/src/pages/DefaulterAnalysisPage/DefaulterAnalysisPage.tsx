import { Container, Text, Grid, Box } from "@mantine/core";
import { MdOutlineAccountBalanceWallet } from "react-icons/md";

import DashboardPageLayout from "@/layouts/DashboardPageLayout";
import {
  DefaulterStatsGrid,
  DefaulterPredictionChart,
  RiskBandChart,
} from "./components";
import { defaulterService } from "@/services/defaulterService";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function DefaulterAnalysisPage() {
  const { data, loading, error } = useDashboardData(
    () => defaulterService.getDashboardData(),
    "Failed to load defaulter analysis data",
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
      title="Default Predictions and Key Metrics – Real time analytics"
      icon={<MdOutlineAccountBalanceWallet size={20} />}
      loading={loading}
    >
      {data && (
        <>
          <Box mb="xs">
            <DefaulterStatsGrid stats={data.stats} />
          </Box>

          <Grid gutter="xs" mb="xs" align="stretch">
            <Grid.Col span={{ base: 12, md: 8 }}>
              <DefaulterPredictionChart
                data={data.charts.defaulterPredictionTrend}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <RiskBandChart data={data.charts.riskBandDistribution} />
            </Grid.Col>
          </Grid>
        </>
      )}
    </DashboardPageLayout>
  );
}
