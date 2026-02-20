import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
} from "recharts";
import {  Box, Text } from "@mantine/core";

import { ChatChartProps } from "./ChatChart.types";
import { formatLabel } from "@/utils/formatLabel";

const COLORS = [
  "#4caf50",
  "#84cc16",
  "#65a30d",
  "#43a047",
  "#a3e635",
  "#2e7d32",
];

// Format large numbers to K/M format
const formatYAxis = (value: number | undefined): string => {
  if (value === undefined || value === null) return "";
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }
  return value.toString();
};

// Format tooltip values with commas
const formatTooltip = (value: number | string | undefined): string => {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  return value.toLocaleString();
};

export function ChatChart({ data }: ChatChartProps) {
  if (!data || !data.records || !data.chart_type) return null;

  const { records, chart_type, x_key, y_keys } = data;

  console.log("Rendering ChatChart with data:", data, x_key, y_keys);

  // Preprocess records to convert string numbers with commas to actual numbers
  const processedRecords = records.map(record => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const processedRecord: Record<string, any> = { ...record };
    
    // Convert string values with commas to numbers for y_keys
    y_keys.forEach(key => {
      const value = processedRecord[key];
      if (typeof value === 'string') {
        // Remove commas and convert to number
        const numValue = parseFloat(value.replace(/,/g, ''));
        if (!isNaN(numValue)) {
          processedRecord[key] = numValue;
        }
      }
    });
    
    return processedRecord;
  });

  const renderChart = () => {
    switch (chart_type) {
      case "bar":
        return (
          <BarChart data={processedRecords} margin={{ top: 5, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={x_key} 
              label={{ value: formatLabel(x_key), position: "insideBottom", offset: 2, style: { fontSize: 12 } }}
              height={50}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tickFormatter={formatYAxis}
              label={{ value: y_keys.map(formatLabel).join(", "), angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
              width={70}
              tick={{ fontSize: 12 }}
            />
            <Tooltip formatter={formatTooltip} />
            <Legend wrapperStyle={{ marginTop: "20px", fontSize: "12px" }} />
            {y_keys.map((key, i) => (
              <Bar key={key} dataKey={key} name={formatLabel(key)} fill={COLORS[i % COLORS.length]} />
            ))}
          </BarChart>
        );
      case "line":
        return (
          <LineChart data={processedRecords} margin={{ top: 5, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={x_key} 
              label={{ value: formatLabel(x_key), position: "insideBottom", offset: -5, style: { fontSize: 12 } }}
              height={50}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tickFormatter={formatYAxis}
              label={{ value: y_keys.map(formatLabel).join(", "), angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
              width={70}
              tick={{ fontSize: 12 }}
            />
            <Tooltip formatter={formatTooltip} />
            <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px" }} />
            {y_keys.map((key, i) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                name={formatLabel(key)}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        );
      case "area":
        return (
          <AreaChart data={processedRecords} margin={{ top: 5, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey={x_key} 
              label={{ value: formatLabel(x_key), position: "insideBottom", offset: -5, style: { fontSize: 12 } }}
              height={50}
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tickFormatter={formatYAxis}
              label={{ value: y_keys.map(formatLabel).join(", "), angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
              width={70}
              tick={{ fontSize: 12 }}
            />
            <Tooltip formatter={formatTooltip} />
            <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px" }} />
            {y_keys.map((key, i) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                name={formatLabel(key)}
                stroke={COLORS[i % COLORS.length]}
                fill={COLORS[i % COLORS.length]}
              />
            ))}
          </AreaChart>
        );
      case "pie": {
        // For pie charts, use first y_key as the value
        const valueKey = y_keys[0];
        const pieDataWithColors = processedRecords.map((entry, index) => ({
          ...entry,
          fill: COLORS[index % COLORS.length],
        }));
        return (
          <PieChart>
            <Pie
              data={pieDataWithColors}
              dataKey={valueKey}
              nameKey={x_key}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            />
            <Tooltip />
            <Legend />
          </PieChart>
        );
      }
      default:
        return <Text c="red">Unsupported chart type: {chart_type}</Text>;
    }
  };

  return (
    <Box my="sm" style={{ width: "100%" }}>
      <Box h={300} w="100%">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
