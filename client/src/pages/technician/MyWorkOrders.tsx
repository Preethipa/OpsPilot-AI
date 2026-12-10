
import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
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
import {
    IconButton,
    Tooltip,
} from "@mui/material";

import {
    VisibilityOutlined,
    PlayArrowRounded,
    PauseRounded,
    CheckCircleOutlineRounded,
    CancelOutlined,
} from "@mui/icons-material";

import type { WorkOrder, WorkOrderStatus } from "../../types/workOrder.types";
import StatusChip from "../../components/common/StatusChip";
import PriorityLabel from "../../components/common/PriorityLabel";
import workOrderService from "../../services/workOrderService";
import DashboardLayout from "../../layouts/DashboardLayout";
import WorkOrderDetailsDrawer from "../../components/workOrders/WorkOrderDetailsDrawer";
import "react-confirm-alert/src/react-confirm-alert.css";
import { showConfirmDialog } from "../../utils/confirmDialog";
import { toast } from "react-toastify";

const MyWorkOrders = () => {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(null);
    const [updatingWorkOrderId, setUpdatingWorkOrderId] = useState<string | null>(null);

    const fetchWorkOrders = async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
            }

            setError("");

            const data = await workOrderService.getWorkOrders();
            setWorkOrders(data);
        } catch (err) {
            setError(
                "Unable to load your work orders. Please try again."
            );
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        let active = true;

        const loadWorkOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await workOrderService.getWorkOrders();

                if (active) {
                    setWorkOrders(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        "Unable to load your work orders. Please try again."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadWorkOrders();

        return () => {
            active = false;
        };
    }, []);

    const handleViewWorkOrder = (id: string) => {
        setSelectedWorkOrderId(id);
        setDetailsOpen(true);
    };


    const handleStatusUpdate = async (
        orderId: string,
        status: WorkOrderStatus
    ) => {
        if (updatingWorkOrderId) return;

        const updateStatus = async () => {
            try {
                setUpdatingWorkOrderId(orderId);

                await workOrderService.updateWorkOrderStatus(
                    orderId,
                    status
                );

                toast.success(
                    status === "completed"
                        ? "Work order completed successfully."
                        : status === "cancelled"
                            ? "Work order cancelled successfully."
                            : "Work order status updated successfully."
                );

                await fetchWorkOrders(false);
            } catch (error: unknown) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to update work order status."
                );
            } finally {
                setUpdatingWorkOrderId(null);
            }
        };

        if (status === "completed" || status === "cancelled") {
            const isCompleted = status === "completed";

            showConfirmDialog({
                title: isCompleted
                    ? "Complete Work Order?"
                    : "Cancel Work Order?",
                message: isCompleted
                    ? "Are you sure you want to mark this work order as completed? This action cannot be undone."
                    : "Are you sure you want to cancel this work order? This action cannot be undone.",
                confirmText: isCompleted ? "Yes, Complete" : "Yes, Cancel",
                confirmColor: isCompleted ? "#16a34a" : "#dc2626",
                onConfirm: updateStatus,
            });

            return;
        }

        await updateStatus();
    };



    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    py: 6,
                }}
            >
                <CircularProgress size={28} />
            </Box>
        );
    }

    return (
        <DashboardLayout>
            <Box>
                {/* Page Header */}
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    sx={{
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", sm: "center" },
                        mb: 2.5,
                    }}
                >
                    <Box>
                        <Typography
                            sx={{
                                fontSize: 20,
                                fontWeight: 700,
                                color: "#172033",
                            }}
                        >
                            My Work Orders
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 12,
                                color: "#64748b",
                                mt: 0.4,
                            }}
                        >
                            View and manage your assigned service operations
                        </Typography>
                    </Box>

                    <Typography
                        sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#64748b",
                        }}
                    >
                        {workOrders.length} Work Orders
                    </Typography>
                </Stack>

                {/* Error Message */}
                {error && (
                    <Alert
                        severity="error"
                        sx={{
                            mb: 2,
                            fontSize: 12,
                            borderRadius: 1.5,
                            "& .MuiAlert-message": {
                                fontSize: 12,
                            },
                        }}
                    >
                        {error}
                    </Alert>
                )}

                {/* Work Orders Table */}
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        border: "1px solid #e5e9f0",
                        borderRadius: 2,
                        overflowX: "auto",
                    }}
                >
                    <Table
                        size="small"
                        sx={{
                            minWidth: 850,
                        }}
                    >
                        <TableHead>
                            <TableRow
                                sx={{
                                    backgroundColor: "#f8fafc",
                                    "& th": {
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: "#64748b",
                                        whiteSpace: "nowrap",
                                        py: 1.4,
                                    },
                                }}
                            >
                                <TableCell>Work Order</TableCell>
                                <TableCell>Title</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Service Type</TableCell>
                                <TableCell>Priority</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Due Date</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {workOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography
                                            sx={{
                                                fontSize: 13,
                                                color: "#94a3b8",
                                                py: 4,
                                            }}
                                        >
                                            No assigned work orders found.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                workOrders.map((order) => (
                                    <TableRow
                                        key={order._id}
                                        hover
                                        sx={{
                                            "& td": {
                                                fontSize: 12,
                                                color: "#475569",
                                                py: 1.3,
                                                whiteSpace: "nowrap",
                                            },
                                        }}
                                    >
                                        <TableCell>
                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    color: "#2563eb",
                                                }}
                                            >
                                                {order.workOrderNumber}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 500,
                                                    color: "#1e293b",
                                                }}
                                            >
                                                {order.title}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            {typeof order.customer === "object"
                                                ? order.customer?.customerName ?? "—"
                                                : "—"}
                                        </TableCell>

                                        <TableCell>
                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    textTransform: "capitalize",
                                                }}
                                            >
                                                {order.serviceType.replace("_", " ")}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            <PriorityLabel priority={order.priority} />
                                        </TableCell>

                                        <TableCell>
                                            <StatusChip status={order.status} />
                                        </TableCell>

                                        <TableCell>
                                            {order.dueDate
                                                ? new Date(order.dueDate).toLocaleDateString(
                                                    "en-IN"
                                                )
                                                : "—"}
                                        </TableCell>


                                        <TableCell align="right">
                                            <Stack
                                                direction="row"
                                                spacing={0.5}
                                                sx={{
                                                    justifyContent: "flex-end",
                                                    alignItems: "center",
                                                    flexWrap: "nowrap",
                                                }}
                                            >
                                                {/* View Details */}
                                                <Tooltip title="View Work Order Details">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleViewWorkOrder(order._id)}
                                                    >
                                                        <VisibilityOutlined sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                </Tooltip>

                                                {/* Start Work */}
                                                {order.status === "assigned" && (
                                                    <Tooltip title="Start Work">
                                                        <IconButton
                                                            disabled={Boolean(updatingWorkOrderId)}
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "in_progress")
                                                            }
                                                        >
                                                            {updatingWorkOrderId === order._id ? (
                                                                <CircularProgress size={16} />
                                                            ) : (
                                                                <PlayArrowRounded />
                                                            )}
                                                        </IconButton>
                                                    </Tooltip>
                                                )}

                                                {/* Put On Hold */}
                                                {order.status === "in_progress" && (
                                                    <Tooltip title="Put On Hold">
                                                        <IconButton
                                                            size="small"
                                                            color="warning"
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "on_hold")
                                                            }
                                                        >
                                                            <PauseRounded sx={{ fontSize: 18 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}

                                                {/* Resume Work */}
                                                {order.status === "on_hold" && (
                                                    <Tooltip title="Resume Work">
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "in_progress")
                                                            }
                                                        >
                                                            <PlayArrowRounded sx={{ fontSize: 19 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}

                                                {/* Complete Work */}
                                                {order.status === "in_progress" && (
                                                    <Tooltip title="Mark as Completed">
                                                        <IconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "completed")
                                                            }
                                                        >
                                                            <CheckCircleOutlineRounded sx={{ fontSize: 18 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}

                                                {/* Cancel Work */}
                                                {(order.status === "assigned" ||
                                                    order.status === "on_hold") && (
                                                        <Tooltip title="Cancel Work Order">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() =>
                                                                    handleStatusUpdate(order._id, "cancelled")
                                                                }
                                                            >
                                                                <CancelOutlined sx={{ fontSize: 18 }} />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}
                                            </Stack>
                                        </TableCell>

                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <WorkOrderDetailsDrawer
                open={detailsOpen}
                workOrderId={selectedWorkOrderId}
                onClose={() => setDetailsOpen(false)}
            />
        </DashboardLayout>
    );
};

export default MyWorkOrders;
