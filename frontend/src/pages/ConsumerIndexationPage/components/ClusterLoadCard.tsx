import { Paper, Text, Group, Stack } from "@mantine/core";

import type { ClusterLoadCardProps } from "./ClusterLoadCard.types";

export default function ClusterLoadCard({ suggestion }: ClusterLoadCardProps) {
  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <Stack gap="0">
        <Text mb="0" size="xs" c="dimmed">
          {suggestion.clusterTag}
        </Text>
        <Text fw={700} mt="0" size="lg">
          {suggestion.identifier}
        </Text>

        <Group justify="space-between" mt="xs">
          <Stack gap={0}>
            <Text size="xs" c="red" fw={500}>
              Source DTR
            </Text>
            <Text size="sm" fw={600}>
              {suggestion.sourceDtr}
            </Text>
          </Stack>
          <Stack gap={0} align="flex-end">
            <Text size="xs" c="green" fw={500}>
              Target DTR
            </Text>
            <Text size="sm" fw={600}>
              {suggestion.targetDtr}
            </Text>
          </Stack>
        </Group>
      </Stack>
    </Paper>
  );
}
