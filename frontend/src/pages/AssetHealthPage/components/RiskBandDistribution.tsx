import { Paper, Title, Box } from "@mantine/core";
import { ResponsiveContainer, PieChart, Pie, Tooltip } from "recharts";
import { RiskDistribution } from "@/types/assets.types";

interface Props {
  data: RiskDistribution[];
}

export default function RiskBandDistribution({ data }: Props) {
  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <Title order={4} mb="md" size="h6">
        Risk Band Distribution
      </Title>
      <Box h={250}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.map((entry) => ({ ...entry, fill: entry.color }))}
              dataKey="value"
              innerRadius={0}
              outerRadius={100}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              strokeWidth={0}
              cornerRadius="5%"
            />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
