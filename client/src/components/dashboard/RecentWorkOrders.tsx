
import {
    Box,
    Chip,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";

import type { RecentWorkOrder } from "../../types/dashboard.types";
import PriorityLabel from "../common/PriorityLabel";
import StatusChip from "../common/StatusChip";

interface RecentWorkOrdersProps {
    data: RecentWorkOrder[];
}

const statusStyles: Record<
    RecentWorkOrder["status"],
    {
        label: string;
        color: "default" | "info" | "warning" | "success" | "error";
    }
> = {
    open: { label: "Open", color: "info" },
    assigned: { label: "Assigned", color: "info" },
    in_progress: { label: "In Progress", color: "warning" },
    on_hold: { label: "On Hold", color: "warning" },
    completed: { label: "Completed", color: "success" },
    cancelled: { label: "Cancelled", color: "error" },
};

const priorityColors: Record<
    RecentWorkOrder["priority"],
    "default" | "info" | "warning" | "error"
> = {
    low: "info",
    medium: "default",
    high: "warning",
    urgent: "error",
};

function RecentWorkOrders({ data }: RecentWorkOrdersProps) {
    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
        });

    const compactCell = {
        py: 0.55,
        px: 1,
        whiteSpace: "nowrap",
    } as const;

    const compactText = {
        fontSize: 10,
        lineHeight: 1.35,
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 1.2, md: 1.5 },
                borderRadius: 2.5,
                border: "1px solid #EEF0F6",
                backgroundColor: "#FFFFFF",
            }}
        >
            <Stack

                sx={{
                    direction: "row",
                    justifyContent: "space-between",
                    mb: 0.8
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 2,
                    }}
                >
                    {/* Left side: Title and subtitle */}
                    <Box>
                        <Typography
                            sx={{
                                fontSize: 15,
                                fontWeight: 800,
                                color: "#18233D",
                                lineHeight: 1.4,
                            }}
                        >
                            Recent Work Orders
                        </Typography>

                        <Typography
                            sx={{
                                mt: 0.3,
                                fontSize: 11,
                                color: "#929CAF",
                            }}
                        >
                            Latest work orders across your operations
                        </Typography>
                    </Box>

                    {/* Right side: Count */}
                    <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                        <Chip
                            label={`${data.length} Orders`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{
                                height: 21,
                                fontSize: 9,
                                "& .MuiChip-label": { px: 0.8 },
                            }}
                        />


                    </Box>
                </Box>


            </Stack>

            {data.length === 0 ? (
                <Box sx={{ py: 2, textAlign: "center" }}>
                    <Typography sx={{ fontSize: 11 }} color="text.secondary">
                        No work orders available yet.
                    </Typography>
                </Box>
            ) : (
                <TableContainer sx={{ overflowX: "auto" }}>
                    <Table
                        size="small"
                        sx={{
                            minWidth: 760,
                            tableLayout: "auto",
                            "& .MuiTableCell-root": {
                                borderBottom: "1px solid #F0F2F7",
                            },
                        }}
                    >
                        <TableHead>
                            <TableRow sx={{ bgcolor: "#F8F9FC" }}>
                                {[
                                    "Work Order",
                                    "Customer",
                                    "Asset",
                                    "Technician",
                                    "Priority",
                                    "Status",
                                    "Created",
                                ].map((heading) => (
                                    <TableCell
                                        key={heading}
                                        sx={{
                                            ...compactCell,
                                            fontSize: 10,
                                            fontWeight: 700,
                                            color: "#7C879D",
                                        }}
                                    >
                                        {heading}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {data.map((workOrder) => (
                                <TableRow
                                    key={workOrder.id}
                                    hover
                                    sx={{
                                        "&:last-child td": { borderBottom: 0 },
                                    }}
                                >
                                    <TableCell sx={compactCell}>
                                        <Typography sx={{ ...compactText, fontWeight: 700 }}>
                                            {workOrder.workOrderNumber}
                                        </Typography>
                                        <Typography
                                            sx={{
                                                fontSize: 9,
                                                color: "#929CAF",
                                                maxWidth: 140,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                            noWrap
                                        >
                                            {workOrder.title}
                                        </Typography>
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <Typography sx={compactText}>
                                            {workOrder.customerName}
                                        </Typography>
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <Typography sx={compactText}>
                                            {workOrder.assetName}
                                        </Typography>
                                        <Typography sx={{ fontSize: 9, color: "#929CAF" }}>
                                            {workOrder.assetCode}
                                        </Typography>
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <Typography sx={compactText}>
                                            {workOrder.assignedTechnicianName}
                                        </Typography>
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <PriorityLabel priority={workOrder.priority} />
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <StatusChip status={workOrder.status} />
                                    </TableCell>

                                    <TableCell sx={compactCell}>
                                        <Typography sx={{ ...compactText, color: "#7C879D" }}>
                                            {formatDate(workOrder.createdAt)}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Paper>
    );
}

export default RecentWorkOrders;
