
import { Box, Typography } from "@mui/material";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import type { WorkOrderStatus } from "../../types/dashboard.types";

interface WorkOrderStatusChartProps {
  status: WorkOrderStatus;
}

function WorkOrderStatusChart({
  status,
}: WorkOrderStatusChartProps) {
  const statusData = [
    { name: "Open", value: status.open, color: "#F5A623" },
    { name: "Assigned", value: status.assigned, color: "#4285F4" },
    { name: "In Progress", value: status.inProgress, color: "#7567F5" },
    { name: "Completed", value: status.completed, color: "#20B486" },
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
        Current status distribution
      </Typography>

      <Box
        sx={{
          width: "100%",
          height: 115,
          position: "relative",
          mt: 0.3,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              innerRadius={34}
              outerRadius={49}
              paddingAngle={3}
              stroke="none"
            >
              {statusData.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <Typography sx={{ fontSize: 19, fontWeight: 800, color: "#18233D" }}>
            {total}
          </Typography>
          <Typography sx={{ fontSize: 8, color: "#929CAF" }}>
            Total orders
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          columnGap: 1,
          rowGap: 0.7,
          mt: 0.3,
        }}
      >
        {statusData.map((item) => (
          <Box
            key={item.name}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.6,
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                flexShrink: 0,
                borderRadius: "50%",
                bgcolor: item.color,
              }}
            />

            <Typography
              noWrap
              sx={{ fontSize: 9, color: "#7C879D" }}
            >
              {item.name}
            </Typography>

            <Typography
              sx={{
                fontSize: 9,
                fontWeight: 700,
                ml: "auto",
                color: "#18233D",
              }}
            >
              {item.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default WorkOrderStatusChart;
