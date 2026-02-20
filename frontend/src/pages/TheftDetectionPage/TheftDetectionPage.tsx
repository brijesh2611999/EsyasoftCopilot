import { Container, Text, Grid, Box } from "@mantine/core";
import { LuCloudAlert } from "react-icons/lu";

import DashboardPageLayout from "@/layouts/DashboardPageLayout";
import TheftFilters from "./components/TheftFilters";
import TheftStatsGrid from "./components/TheftStatsGrid";
import {
  CaseCheckedChart,
  CasesByDivisionChart,
  TheftByCaseTypeChart,
} from "./components/TheftCharts";
import TheftAdditionalCharts from "./components/TheftAdditionalCharts";
import { theftService } from "@/services/theftService";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function TheftDetectionPage() {
  const { data, loading, error } = useDashboardData(
    () => theftService.getDashboardData(),
    "Failed to load theft detection data",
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
      title="Theft Detection – Real time analytics"
      icon={<LuCloudAlert size={20} />}
      loading={loading}
    >
      <TheftFilters />

      {data && (
        <>
          <Grid gutter="md" mb="s" align="stretch">
            <Grid.Col span={{ base: 12, md: 5 }}>
              <TheftStatsGrid stats={data.stats} />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 7 }}>
              <CaseCheckedChart data={data.charts.caseCheckedVsConfirmed} />
            </Grid.Col>
          </Grid>

          <Grid gutter="xl" mb="s">
            <Grid.Col span={{ base: 12, md: 8 }}>
              <CasesByDivisionChart data={data.charts.casesByDivision} />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4 }}>
              <TheftByCaseTypeChart data={data.charts.theftByCaseType} />
            </Grid.Col>
          </Grid>

          <Box mt="s">
            <TheftAdditionalCharts data={data.charts} />
          </Box>
        </>
      )}
    </DashboardPageLayout>
  );
}
