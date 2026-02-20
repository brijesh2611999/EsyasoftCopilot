import { useState } from "react";
import {
  Container,
  Title,
  Button,
  Group,
  Text,
  Grid,
  Stack,
  Paper,
} from "@mantine/core";
import { FiRefreshCw } from "react-icons/fi";

import DashboardPageLayout from "@/layouts/DashboardPageLayout";
import { IndexationStatsGrid, ClusterLoadCard } from "./components";
import { consumerIndexationService } from "@/services/consumerIndexationService";
import { useDashboardData } from "@/hooks/useDashboardData";

export default function ConsumerIndexationPage() {
  const { data, loading, error } = useDashboardData(
    () => consumerIndexationService.getDashboardData(),
    "Failed to load consumer indexation data",
  );
  const DEFAULT_VISIBLE = 8;
  const [visibleCount, setVisibleCount] = useState(DEFAULT_VISIBLE);

  const handleToggleLoad = () => {
    if (!data) return;
    if (visibleCount < data.suggestions.length) {
      setVisibleCount(data.suggestions.length);
    } else {
      setVisibleCount(DEFAULT_VISIBLE);
    }
  };

  if (error) {
    return (
      <Container size="xl" py="xl">
        <Text c="red">{error}</Text>
      </Container>
    );
  }

  return (
    <DashboardPageLayout
      title="Consumer Indexation Summary"
      icon={<FiRefreshCw size={20} />}
      loading={loading}
    >
      {data && (
        <Stack gap="xl">
          {/* Stats Grid */}
          <IndexationStatsGrid stats={data.stats} />

          {/* Suggestions Section */}
          <Paper p="lg" radius="md" withBorder>
            <Title order={4} size="md" mb="xl" fw={600} c="dimmed">
              Customer Cluster Load Reallocation Suggestions - Load Shift
              Summary
            </Title>
            <Grid gutter="md">
              {data.suggestions.slice(0, visibleCount).map((suggestion) => (
                <Grid.Col
                  key={suggestion.id}
                  span={{ base: 12, sm: 6, md: 4, lg: 3 }}
                >
                  <ClusterLoadCard suggestion={suggestion} />
                </Grid.Col>
              ))}
            </Grid>

            {data.suggestions.length > DEFAULT_VISIBLE && (
              <Group justify="flex-end" mt="xl">
                <Button
                  variant="transparent"
                  fw={700}
                  c="#1e1e1e"
                  onClick={handleToggleLoad}
                >
                  {visibleCount < data.suggestions.length
                    ? "Load More"
                    : "Load Less"}
                </Button>
              </Group>
            )}
          </Paper>
        </Stack>
      )}
    </DashboardPageLayout>
  );
}
