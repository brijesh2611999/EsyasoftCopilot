import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  LabelList,
} from "recharts";
import {
  Paper,
  Title as MantineTitle,
  Grid,
  Group,
  Text,
  Box,
} from "@mantine/core";
import { ChartData as ChartDataType } from "../../../types/theft.types";
import styles from "./TheftAdditionalCharts.module.css";

interface TheftAdditionalChartsProps {
  data: {
    caseStatusDistribution: ChartDataType;
    assessedLossByCycle: ChartDataType;
    panchnamaBilling: ChartDataType;
    theftIntensityByZone: ChartDataType;
  };
}

interface TooltipPayload {
  name: string;
  value: number;
  fill: string;
}

interface BarTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

const CustomBarTooltip = ({ active, payload, label }: BarTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.barTooltip}>
        <div className={styles.barTooltipLabel}>{label}</div>
        {payload.map((entry, index: number) => (
          <div
            key={index}
            style={{
              color: entry.fill.includes("purple") ? "#a78bfa" : "#bef264",
            }}
          >
            {entry.name === "consumption" || entry.name === "count"
              ? "Count"
              : entry.name}
            : {entry.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface PieTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
}

const CustomPieTooltip = ({ active, payload }: PieTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.pieTooltip}>
        {payload[0].name}: {payload[0].value}
      </div>
    );
  }
  return null;
};

export default function TheftAdditionalCharts({
  data,
}: TheftAdditionalChartsProps) {
  const caseStatusData = data.caseStatusDistribution.labels.map(
    (label, index) => ({
      name: label,
      value: data.caseStatusDistribution.data?.[index] || 0,
      fill: index === 0 ? "#bef264" : "#ff7171",
    }),
  );

  const assessedLossData = data.assessedLossByCycle.labels.map(
    (label, index) => ({
      label,
      consumption: data.assessedLossByCycle.consumption?.[index] || 0,
    }),
  );

  const panchnamaData = data.panchnamaBilling.labels.map((label, index) => ({
    label,
    count: data.panchnamaBilling.consumption?.[index] || 0,
  }));

  const theftIntensityData = data.theftIntensityByZone.labels.map(
    (label, index) => ({
      label,
      count: data.theftIntensityByZone.consumption?.[index] || 0,
    }),
  );

  return (
    <Grid>
      {/* Case Status Distribution */}
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Paper p="md" radius="md" withBorder h="100%">
          <MantineTitle order={4} size="h5" mb="xl">
            Case Status Distribution
          </MantineTitle>
          <Box className={styles.pieChartBox}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={0} // Thickness 90 with Size 180 means full pie
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2}
                  strokeWidth={0}
                  cornerRadius="5%"
                />
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
          <Group justify="center" mt="xl">
            <Group gap={4}>
              <div
                className={styles.legendBoxSmall}
                style={{ backgroundColor: "#bef264" }}
              />
              <Text size="xs" c="dimmed">
                Resolved
              </Text>
            </Group>
            <Group gap={4}>
              <div
                className={styles.legendBoxSmall}
                style={{ backgroundColor: "#fca5a5" }}
              />
              <Text size="sm" c="dimmed">
                Pending
              </Text>
            </Group>
          </Group>
        </Paper>
      </Grid.Col>

      {/* Assessed Loss by Cycle */}
      <Grid.Col span={{ base: 12, md: 8 }}>
        <Paper p="md" radius="md" withBorder h="100%">
          <Group justify="space-between" mb="xl">
            <MantineTitle order={4} size="h5">
              Assessed Loss by Cycle
            </MantineTitle>
            <Group gap={8}>
              <div
                className={styles.legendBox}
                style={{ background: "#bef264" }}
              />
              <Text size="sm" c="dimmed">
                Consumption
              </Text>
            </Group>
          </Group>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={assessedLossData}
                margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="lime-gradient-add"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#bef264" stopOpacity={1} />
                    <stop offset="100%" stopColor="#eff0f9" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="0"
                  vertical={false}
                  stroke="var(--mantine-color-gray-2)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{ fill: "transparent" }}
                />
                <Bar
                  dataKey="consumption"
                  fill="url(#lime-gradient-add)"
                  radius={[7, 7, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      </Grid.Col>

      {/* Panchnama Billing Done Overtime */}
      <Grid.Col span={12}>
        <Paper p="md" radius="md" withBorder>
          <Group justify="space-between" mb="xl">
            <MantineTitle order={4} size="h5">
              Panchnama Billing Done Overtime
            </MantineTitle>
            <Group gap={8}>
              <div
                className={styles.legendBox}
                style={{ background: "#a78bfa" }}
              />
              <Text size="sm" c="dimmed" fw={500}>
                Consumer Survey Count
              </Text>
            </Group>
          </Group>
          <div className={styles.chartContainerLarge}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={panchnamaData}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="purple-gradient-panchnama"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                    <stop offset="100%" stopColor="#eff0f9" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="0"
                  vertical={false}
                  stroke="var(--mantine-color-gray-2)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{ fill: "transparent" }}
                />
                <Bar
                  dataKey="count"
                  fill="url(#purple-gradient-panchnama)"
                  radius={[7, 7, 0, 0]}
                  barSize={40}
                >
                  <LabelList
                    dataKey="count"
                    position="insideTop"
                    fill="#fff"
                    fontSize={10}
                    offset={10}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      </Grid.Col>

      {/* Theft Intensity by Zone */}
      <Grid.Col span={12}>
        <Paper p="md" radius="md" withBorder>
          <Group justify="space-between" mb="xl">
            <MantineTitle order={4} size="h5">
              Theft Intensity by Zone
            </MantineTitle>
            <Group gap={8}>
              <div
                className={styles.legendBox}
                style={{ background: "#a78bfa" }}
              />
              <Text size="sm" c="dimmed" fw={500}>
                Consumer Survey Count
              </Text>
            </Group>
          </Group>
          <div className={styles.chartContainerLarge}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={theftIntensityData}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="purple-gradient-intensity"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                    <stop offset="100%" stopColor="#eff0f9" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="0"
                  vertical={false}
                  stroke="var(--mantine-color-gray-2)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#868e96" }}
                  tickMargin={10}
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{ fill: "transparent" }}
                />
                <Bar
                  dataKey="count"
                  fill="url(#purple-gradient-intensity)"
                  radius={[10, 10, 0, 0]}
                  barSize={40}
                >
                  <LabelList
                    dataKey="count"
                    position="insideTop"
                    fill="#fff"
                    fontSize={10}
                    offset={10}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Paper>
      </Grid.Col>
    </Grid>
  );
}
