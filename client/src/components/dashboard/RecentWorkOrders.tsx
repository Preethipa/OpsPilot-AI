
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
    Button,
} from "@mui/material";

import type { RecentWorkOrder } from "../../types/dashboard.types";
import PriorityLabel from "../common/PriorityLabel";
import StatusChip from "../common/StatusChip";
import { useNavigate } from "react-router-dom";

interface RecentWorkOrdersProps {
    subTitle:string;
    data: RecentWorkOrder[];
    viewAllPath?: string;
}

function RecentWorkOrders({subTitle, data, viewAllPath }: RecentWorkOrdersProps) {
    const navigate = useNavigate();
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
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 0.8,
                    width: "100%",
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                        width: "100%",
                    }}
                >
                    {/* Left side: Title and subtitle */}
                    <Box sx={{ minWidth: 0, flex: 1 }}>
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
                         {subTitle ? subTitle :"Latest work orders across your operations"}   
                        </Typography>
                    </Box>

                    {/* Right side: Count */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            flexWrap: "wrap",
                            gap: 0.7,
                            flexShrink: 0,
                        }}
                    >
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
                        {viewAllPath && (
                            <Button
                                size="small"
                                variant="contained"
                                onClick={() => navigate(viewAllPath)}
                                sx={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    textTransform: "none",
                                    minWidth: "auto",
                                    px: 1,
                                }}
                            >
                                View All
                            </Button>
                        )}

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
                <TableContainer className="recent-work-orders-table">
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
