
import { Box, Typography } from "@mui/material";

interface WorkOrderPriorityChartProps {
  subTitle: string;
  priority: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
}

function WorkOrderPriorityChart({
  subTitle,
  priority,
}: WorkOrderPriorityChartProps) {
  const priorityData = [
    { name: "Low", value: priority.low, color: "#20B486" },
    { name: "Medium", value: priority.medium, color: "#4285F4" },
    { name: "High", value: priority.high, color: "#F5A623" },
    { name: "Urgent", value: priority.urgent, color: "#EF4444" },
  ];

  const total = priorityData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <Box
      sx={{
        height: "100%",
        minWidth: 0,
        p: { xs: 1.2, md: 1.5 },
        bgcolor: "#FFFFFF",
        border: "1px solid #EEF0F6",
        borderRadius: 2.5,
        fontFamily: "inherit",
      }}
    >
      <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#18233D" }}>
        Priority Overview
      </Typography>

      <Typography sx={{ fontSize: 9, color: "#929CAF", mt: 0.2 }}>
        {subTitle ? subTitle : " Work orders by priority"}
      </Typography>

      <Box sx={{ mt: { xs: 1.5, sm: 2.2 } }}>
        {priorityData.map((item) => {
          const percentage =
            total > 0 ? (item.value / total) * 100 : 0;

          return (
            <Box key={item.name} sx={{ mb: { xs: 1.4, sm: 1.8 } }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 0.6,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      bgcolor: item.color,
                    }}
                  />

                  <Typography sx={{ fontSize: 9, color: "#7C879D" }}>
                    {item.name}
                  </Typography>
                </Box>

                <Typography
                  sx={{ fontSize: 9, fontWeight: 800, color: "#18233D" }}
                >
                  {item.value}
                </Typography>
              </Box>

              <Box
                sx={{
                  height: 6,
                  bgcolor: "#F1F3F8",
                  borderRadius: 5,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: `${percentage}%`,
                    height: "100%",
                    bgcolor: item.color,
                    borderRadius: 5,
                    transition: "width 0.3s ease",
                  }}
                />
              </Box>
            </Box>
          );
        })}
      </Box>

    </Box>
  );
}

export default WorkOrderPriorityChart;
