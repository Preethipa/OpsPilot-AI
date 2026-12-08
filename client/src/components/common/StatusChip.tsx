
import { Chip } from "@mui/material";
import type { WorkOrderStatus } from "../../types/workOrder.types";

interface StatusChipProps {
  status: WorkOrderStatus;
}

const statusStyles: Record<
  WorkOrderStatus,
  { label: string; color: string; background: string }
> = {
  open: {
    label: "Open",
    color: "#D97706",
    background: "#FFF7E6",
  },
  assigned: {
    label: "Assigned",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  in_progress: {
    label: "In Progress",
    color: "#7C3AED",
    background: "#F3EFFF",
  },
  on_hold: {
    label: "On Hold",
    color: "#B45309",
    background: "#FFF7ED",
  },
  completed: {
    label: "Completed",
    color: "#059669",
    background: "#ECFDF5",
  },
  cancelled: {
    label: "Cancelled",
    color: "#DC2626",
    background: "#FEF2F2",
  },
};

function StatusChip({ status }: StatusChipProps) {
  const style = statusStyles[status];

  return (
    <Chip
      label={style.label}
      size="small"
      sx={{
        height: 22,
        fontSize: 10,
        fontWeight: 600,
        color: style.color,
        bgcolor: style.background,
        borderRadius: 1.5,
      }}
    />
  );
}

export default StatusChip;
