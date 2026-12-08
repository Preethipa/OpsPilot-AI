
import { Typography } from "@mui/material";
import type { WorkOrderPriority } from "../../types/workOrder.types";

interface PriorityLabelProps {
  priority: WorkOrderPriority;
}

const priorityStyles: Record<WorkOrderPriority, string> = {
  low: "#64748B",
  medium: "#2563EB",
  high: "#D97706",
  urgent: "#DC2626",
};

function PriorityLabel({ priority }: PriorityLabelProps) {
  return (
    <Typography
      sx={{
        fontSize: 10,
        fontWeight: 700,
        color: priorityStyles[priority],
        textTransform: "capitalize",
      }}
    >
      {priority}
    </Typography>
  );
}

export default PriorityLabel;
