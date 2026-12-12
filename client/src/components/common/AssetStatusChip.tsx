
import { Chip } from "@mui/material";
import type { AssetStatus } from "../../services/assetService";

interface AssetStatusChipProps {
  status: AssetStatus;
}

const statusStyles: Record<
  AssetStatus,
  { label: string; color: string; background: string }
> = {
  active: {
    label: "Active",
    color: "#059669",
    background: "#ECFDF5",
  },
  under_maintenance: {
    label: "Under Maintenance",
    color: "#B45309",
    background: "#FFF7ED",
  },
  inactive: {
    label: "Inactive",
    color: "#64748B",
    background: "#F1F5F9",
  },
  retired: {
    label: "Retired",
    color: "#DC2626",
    background: "#FEF2F2",
  },
};

function AssetStatusChip({ status }: AssetStatusChipProps) {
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

export default AssetStatusChip;
