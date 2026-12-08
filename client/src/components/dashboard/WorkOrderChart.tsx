
import { Box, Typography } from "@mui/material";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import type { MonthlyWorkOrder } from "../../types/dashboard.types";

interface WorkOrderChartProps {
  data: MonthlyWorkOrder[];
}

const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function WorkOrderChart({ data }: WorkOrderChartProps) {
  const chartData = data.map((item) => ({
    month: `${monthNames[item.month - 1] ?? ""} ${String(item.year).slice(-2)}`,
    orders: item.count,
  }));

  return (
    <Box
      sx={{
        height: "100%",
        minWidth: 0,
        p: { xs: 1.2, md: 1.5 },
        bgcolor: "#FFFFFF",
        border: "1px solid #EEF0F6",
        borderRadius: 2.5,
      }}
    >
      <Typography
        sx={{ fontSize: 13, fontWeight: 800, color: "#18233D" }}
      >
        Work Order Overview
      </Typography>

      <Typography
        sx={{ fontSize: 9, color: "#929CAF", mt: 0.2, mb: 0.5 }}
      >
        Monthly work orders · Last 12 months
      </Typography>

      <Box sx={{ width: "100%", height: 145 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 5, left: -22, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="orderGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#7567F5" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#7567F5" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#EEF0F6"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              interval="preserveStartEnd"
              tick={{ fontSize: 8, fill: "#929CAF" }}
              axisLine={false}
              tickLine={false}
              tickMargin={6}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 9, fill: "#929CAF" }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #EEF0F6",
                fontSize: 11,
              }}
              formatter={(value) => [value, "Work Orders"]}
            />

            <Area
              type="monotone"
              dataKey="orders"
              stroke="#7567F5"
              strokeWidth={2}
              fill="url(#orderGradient)"
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}

export default WorkOrderChart;
