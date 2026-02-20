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
} from "recharts";
import { Paper, Title as MantineTitle, Group, Text } from "@mantine/core";
import { ChartData as ChartDataType } from "../../../types/theft.types";
import styles from "./TheftCharts.module.css";

interface SingleChartProps {
  data: ChartDataType;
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
            {entry.name === "consumption" ? "Consumption" : "Consumer Count"}:{" "}
            {entry.value}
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

export function CaseCheckedChart({ data }: SingleChartProps) {
  const chartData = data.labels.map((label, index) => ({
    label,
    consumption: data.consumption?.[index] || 0,
    consumerCount: data.consumerCount?.[index] || 0,
  }));

  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <Group justify="space-between" mb="xl">
        <MantineTitle order={4} size="h5">
          Case Checked Vs Percent Confirmed
        </MantineTitle>
        <Group gap="xl">
          <Group gap={8}>
            <div
              className={styles.legendBox}
              style={{ background: "#9eaef9" }}
            />
            <Text size="sm" c="dimmed">
              Consumption
            </Text>
          </Group>
          <Group gap={8}>
            <div
              className={styles.legendBox}
              style={{ background: "#bef264" }}
            />
            <Text size="sm" c="dimmed">
              Consumer Count
            </Text>
          </Group>
        </Group>
      </Group>
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="purple-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                <stop offset="100%" stopColor="#eff0f9" stopOpacity={1} />
              </linearGradient>
              <linearGradient id="orange-gradient" x1="0" y1="0" x2="0" y2="1">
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
              fill="url(#purple-gradient)"
              radius={[4, 4, 0, 0]}
              barSize={40}
            />
            <Bar
              dataKey="consumerCount"
              fill="url(#orange-gradient)"
              radius={[4, 4, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Paper>
  );
}

export function CasesByDivisionChart({ data }: SingleChartProps) {
  const chartData = data.labels.map((label, index) => ({
    label,
    consumption: data.consumption?.[index] || 0,
    consumerCount: data.consumerCount?.[index] || 0,
  }));

  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <Group justify="space-between" mb="xl">
        <MantineTitle order={4} size="h5">
          Cases by Division
        </MantineTitle>
        <Group gap="md">
          <Group gap={8}>
            <div
              className={styles.legendBox}
              style={{ background: "#a78bfa" }}
            />
            <Text size="sm" c="dimmed">
              Consumption
            </Text>
          </Group>
          <Group gap={8}>
            <div
              className={styles.legendBox}
              style={{ background: "#bef264" }}
            />
            <Text size="sm" c="dimmed">
              Consumer Count
            </Text>
          </Group>
        </Group>
      </Group>
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="purple-gradient-div"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                <stop offset="100%" stopColor="#eff0f9" stopOpacity={1} />
              </linearGradient>
              <linearGradient
                id="lime-gradient-div"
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
              fill="url(#purple-gradient-div)"
              radius={[4, 4, 0, 0]}
              barSize={40}
            />
            <Bar
              dataKey="consumerCount"
              fill="url(#lime-gradient-div)"
              radius={[4, 4, 0, 0]}
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Paper>
  );
}

export function TheftByCaseTypeChart({ data }: SingleChartProps) {
  const chartData = [
    {
      name: "Abnormal Consumption",
      value: data.data?.[0] || 0,
      fill: "#a78bfa",
    },
    { name: "Other", value: data.data?.[1] || 1, fill: "#e2e8f0" },
  ];

  // Custom label renderer to show values on the correct segments
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, value } = props;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        style={{}} // Style removed as it is handled by className, but Recharts might expect style prop. Actually, it's an SVG text element.
        className={styles.pieLabel}
      >
        {value}
      </text>
    );
  };

  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <MantineTitle order={4} size="h5" mb="xl">
        Theft by Case Type
      </MantineTitle>
      <div className={styles.pieChartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={100}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              strokeWidth={0}
              cornerRadius="5%"
              label={renderCustomLabel}
              labelLine={false}
            />
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <Group justify="center" mt="xl">
        <Group gap={4}>
          <div
            className={styles.legendBoxSmall}
            style={{ backgroundColor: "#a78bfa" }}
          />
          <Text size="xs" c="dimmed">
            Abnormal Consumption
          </Text>
        </Group>
        <Group gap={4}>
          <div
            className={styles.legendBoxSmall}
            style={{ backgroundColor: "#e2e8f0" }}
          />
          <Text size="xs" c="dimmed">
            Other
          </Text>
        </Group>
      </Group>
    </Paper>
  );
}
