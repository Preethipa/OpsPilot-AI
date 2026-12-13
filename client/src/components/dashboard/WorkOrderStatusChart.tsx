
import { Box, Typography } from "@mui/material";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import type { WorkOrderStatusSummary } from "../../types/workOrder.types";

interface WorkOrderStatusChartProps {
  subTitle: string,
  status: WorkOrderStatusSummary;
}

function WorkOrderStatusChart({
  subTitle,
  status,
}: WorkOrderStatusChartProps) {
  const statusData = [
    { name: "Open", value: status.open, color: "#F5A623" },
    { name: "Assigned", value: status.assigned, color: "#4285F4" },
    { name: "In Progress", value: status.inProgress, color: "#7567F5" },
    { name: "Completed", value: status.completed, color: "#20B486" },
    { name: "On Hold", value: status.onHold ?? 0, color: "#B45309" },
    { name: "Cancelled", value: status.cancelled ?? 0, color: "#EF4444" },
  ];

  const total = statusData.reduce((sum, item) => sum + item.value, 0);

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
        Work Order Status
      </Typography>

      <Typography sx={{ fontSize: 9, color: "#929CAF", mt: 0.2 }}>
        {subTitle ? subTitle : "Current status distribution"}
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          gap: { xs: 1.5, sm: 2 },
          width: "100%",
        }}
      >
        {/* Left: Donut Chart */}
        <Box sx={{ width: { xs: "100%", sm: "60%" }, height: 155 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={43}
                outerRadius={60}
                paddingAngle={2}
                stroke="none"
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip />
              <text
                x="50%"
                y="47%"
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ fontSize: 22, fontWeight: 700, fill: "#1E293B" }}
              >
                {total}
              </text>
              <text
                x="50%"
                y="59%"
                textAnchor="middle"
                dominantBaseline="middle"
                style={{ fontSize: 10, fill: "#64748B" }}
              >
                Total Orders
              </text>
            </PieChart>
          </ResponsiveContainer>
        </Box>

        {/* Right: Status Counts */}
        <Box
          sx={{
            flex: 1,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          {statusData.map((item) => (
            <Box
              key={item.name}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    bgcolor: item.color,
                    flexShrink: 0,
                  }}
                />
                <Typography sx={{ fontSize: 11, color: "#475569" }}>
                  {item.name}
                </Typography>
              </Box>

              <Typography
                sx={{ fontSize: 11, fontWeight: 600, color: "#1E293B" }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default WorkOrderStatusChart;
