import { SimpleGrid, Paper, Text, Group, ThemeIcon, Box } from "@mantine/core";
import { TbCircleCheck, TbSquarePlus } from "react-icons/tb";
import { IconType } from 'react-icons';

import type { IndexationStatsGridProps } from "./IndexationStatsGrid.types";

export default function IndexationStatsGrid({
  stats,
}: IndexationStatsGridProps) {
  const StatItem = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: IconType;
    label: string;
    value: string | number;
  }) => (
    <Group wrap="nowrap" gap="md">
      <ThemeIcon size={48} radius="md" bg="#f1f7e7">
        <Icon size={24} color="#a6a7ab" />
      </ThemeIcon>
      <Box>
        <Text size="xs" c="dimmed" fw={500}>
          {label}
        </Text>
        <Text fw={700} size="xl" lh={1.2}>
          {value}
        </Text>
      </Box>
    </Group>
  );

  return (
    <Paper p="md" radius="md" withBorder>
      <Text fw={600} size="md" mb="md" c="dimmed">
        Theft Cases Analytics
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 3, md: 6 }} spacing="xl">
        <StatItem
          icon={TbSquarePlus}
          label="Overloaded days"
          value={stats.overloadedDays}
        />
        <StatItem
          icon={TbCircleCheck}
          label="Loading Percentaget"
          value={stats.loadingPercentage.toFixed(2)}
        />
        <StatItem
          icon={TbCircleCheck}
          label="Current Unbalance %"
          value={stats.currentUnbalancePercent.toFixed(2)}
        />
        <StatItem
          icon={TbSquarePlus}
          label="FAA"
          value={stats.faa.toFixed(2)}
        />
        <StatItem
          icon={TbCircleCheck}
          label="Loss of Life"
          value={stats.lossOfLife}
        />
        <StatItem
          icon={TbCircleCheck}
          label="Consumers"
          value={stats.consumers}
        />
      </SimpleGrid>
    </Paper>
  );
}
