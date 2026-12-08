
import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: ReactNode;
  iconColor: string;
  iconBackground: string;
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconColor,
  iconBackground,
}: StatCardProps) {
  return (
    <Box
      sx={{
        height: "100%",
        minWidth: 0,
        p: { xs: 1.2, md: 2 },
        bgcolor: "#FFFFFF",
        borderRadius: 2.5,
        border: "1px solid #EEF0F6",
        boxShadow: "0 3px 12px rgba(31, 45, 85, 0.035)",
        transition: "all 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 6px 16px rgba(31, 45, 85, 0.08)",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 0.5,
        }}
      >
        <Typography
          noWrap
          sx={{
            fontSize: { xs: 10, md: 11 },
            color: "#7C879D",
            fontWeight: 600,
          }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            width: 30,
            height: 30,
            flexShrink: 0,
            borderRadius: 1.8,
            display: "grid",
            placeItems: "center",
            color: iconColor,
            bgcolor: iconBackground,
            "& svg": { fontSize: 17 },
          }}
        >
          {icon}
        </Box>
      </Box>

      <Typography
        sx={{
          mt: 0.7,
          fontSize: { xs: 21, md: 24 },
          fontWeight: 800,
          color: "#18233D",
          lineHeight: 1.15,
        }}
      >
        {value}
      </Typography>

      <Typography
        noWrap
        sx={{
          mt: 0.4,
          fontSize: 9,
          color: "#929CAF",
        }}
      >
        {subtitle}
      </Typography>
    </Box>
  );
}

export default StatCard;
