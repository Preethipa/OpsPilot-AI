
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Divider,
    Drawer,
    IconButton,
    Typography,
} from "@mui/material";

import {
    AssignmentOutlined,
    CloseRounded,
    HistoryRounded,
} from "@mui/icons-material";

import workOrderService from "../../services/workOrderService";

import ActivityTimeline from "./ActivityTimeline";

import type {
    WorkOrder,
    WorkOrderActivity,
    WorkOrderActivitiesResponse,
} from "../../types/workOrder.types";

interface WorkOrderDetailsDrawerProps {
    open: boolean;
    workOrderId: string | null;
    onClose: () => void;
}

const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const WorkOrderDetailsDrawer = ({
    open,
    workOrderId,
    onClose,
}: WorkOrderDetailsDrawerProps) => {
    const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
    const [activities, setActivities] = useState<WorkOrderActivity[]>([]);
    const [loading, setLoading] = useState(false);
    const [activityLoading, setActivityLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !workOrderId) return;

        let active = true;

        const fetchWorkOrder = async () => {
            try {
                setLoading(true);
                setError("");
                setWorkOrder(null);

                const response =
                    await workOrderService.getWorkOrderById(workOrderId);

                if (active) {
                    setWorkOrder(response);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load work order"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        const fetchActivities = async () => {
            try {
                setActivityLoading(true);
                setActivities([]);

                const response =
                    (await workOrderService.getWorkOrderActivities(
                        workOrderId
                    )) as WorkOrderActivitiesResponse;

                if (active) {
                    setActivities(response.activities ?? []);
                }
            } catch (err) {
                console.error("Failed to load work order activities:", err);
            } finally {
                if (active) setActivityLoading(false);
            }
        };

        void fetchWorkOrder();
        void fetchActivities();

        return () => {
            active = false;
        };
    }, [open, workOrderId]);

    const customerName =
        !workOrder?.customer
            ? "—"
            : typeof workOrder.customer === "string"
                ? workOrder.customer
                : workOrder.customer.customerName ?? "—";

    const assetName =
        !workOrder?.asset
            ? "—"
            : typeof workOrder.asset === "string"
                ? workOrder.asset
                : workOrder.asset.assetName ?? "—";

    const technicianName =
        !workOrder?.assignedTechnician
            ? "Unassigned"
            : typeof workOrder.assignedTechnician === "string"
                ? workOrder.assignedTechnician
                : workOrder.assignedTechnician.name ?? "Unassigned";
    const details = workOrder
        ? [
            { label: "Title", value: workOrder.title },
            { label: "Description", value: workOrder.description },
            { label: "Customer", value: customerName },
            { label: "Asset", value: assetName },
            { label: "Technician", value: technicianName },
            { label: "Service Type", value: workOrder.serviceType }, {
                label: "Scheduled Date",
                value: formatDate(workOrder.scheduledDate),
            },
            {
                label: "Due Date",
                value: formatDate(workOrder.dueDate),
            },
        ]
        : [];

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            sx={{
                "& .MuiDrawer-paper": {
                    width: {
                        xs: "100%",
                        sm: 480,
                        md: 560,
                    },
                    maxWidth: "100%",
                    bgcolor: "background.default",
                },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                }}
            >
                {/* Drawer Header */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        px: 2,
                        py: 1.75,
                        borderBottom: 1,
                        borderColor: "divider",
                        bgcolor: "background.paper",
                    }}
                >
                    {/* Left: Icon and Work Order Information */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.25,
                            minWidth: 0,
                            flex: 1,
                        }}
                    >
                        <Avatar
                            sx={{
                                width: 36,
                                height: 36,
                                bgcolor: "primary.main",
                                color: "#FFFFFF",
                                flexShrink: 0,
                            }}
                        >
                            <AssignmentOutlined sx={{ fontSize: 19 }} />
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontSize: 15,
                                    fontWeight: 700,
                                    color: "text.primary",
                                }}
                            >
                                Work Order Details
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "text.secondary",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {workOrder?.workOrderNumber ?? "Loading..."}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Right: Priority and Status */}
                    {workOrder && (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "flex-end",
                                gap: 0.75,
                                flexShrink: 0,
                            }}
                        >
                            <Chip
                                label={workOrder.priority}
                                size="small"
                                color={
                                    workOrder.priority === "urgent" ||
                                        workOrder.priority === "high"
                                        ? "error"
                                        : workOrder.priority === "medium"
                                            ? "warning"
                                            : "success"
                                }
                                sx={{
                                    height: 22,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    textTransform: "capitalize",
                                }}
                            />

                            <Chip
                                label={workOrder.status.replace("_", " ")}
                                size="small"
                                color={
                                    workOrder.status === "completed"
                                        ? "success"
                                        : workOrder.status === "cancelled"
                                            ? "error"
                                            : workOrder.status === "in_progress"
                                                ? "info"
                                                : "default"
                                }
                                sx={{
                                    height: 22,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    textTransform: "capitalize",
                                }}
                            />
                        </Box>
                    )}

                    {/* Close Button */}
                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{
                            color: "text.secondary",
                            flexShrink: 0,
                        }}
                    >
                        <CloseRounded fontSize="small" />
                    </IconButton>
                </Box>

                {/* Drawer Content */}
                <Box
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        p: 2,
                    }}
                >
                    {loading ? (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                minHeight: 250,
                            }}
                        >
                            <CircularProgress size={26} />
                        </Box>
                    ) : error ? (
                        <Alert severity="error">{error}</Alert>
                    ) : workOrder ? (
                        <Box>
                            {/* General Information */}
                            <Box
                                sx={{
                                    mb: 3,
                                }}
                            >

                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {
                                            xs: "repeat(2, minmax(0, 1fr))",
                                            sm: "repeat(3, minmax(0, 1fr))",
                                        },
                                        gap: 2,
                                    }}
                                >
                                    {details.map((item) => (
                                        <Box
                                            key={item.label}
                                            sx={{
                                                minWidth: 0,
                                                gridColumn:
                                                    item.label === "Description"
                                                        ? "1 / -1"
                                                        : "auto",
                                            }}
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: 10,
                                                    fontWeight: 600,
                                                    color: "text.secondary",
                                                    mb: 0.5,
                                                }}
                                            >
                                                {item.label}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    color: "text.primary",
                                                    overflowWrap: "anywhere",
                                                    whiteSpace:
                                                        item.label === "Description"
                                                            ? "pre-wrap"
                                                            : "normal",
                                                }}
                                            >
                                                {item.value || "—"}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>

                            <Divider sx={{ mb: 2 }} />

                            {/* Activity History */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 2,
                                    }}
                                >
                                    <HistoryRounded
                                        sx={{
                                            fontSize: 19,
                                            color: "primary.main",
                                        }}
                                    />

                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                    >
                                        Activity History
                                    </Typography>

                                    <Box sx={{ flex: 1 }} />

                                    <Typography
                                        sx={{
                                            fontSize: 10,
                                            color: "text.secondary",
                                        }}
                                    >
                                        {activities.length} activities
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        flex: 1,
                                        height: '53vh',
                                        overflowY: "auto",
                                        pr: 1,
                                        "&::-webkit-scrollbar": {
                                            width: 5,
                                        },
                                        "&::-webkit-scrollbar-thumb": {
                                            bgcolor: "divider",
                                            borderRadius: 5,
                                        },
                                    }}
                                >
                                    <ActivityTimeline
                                        activities={activities}
                                        loading={activityLoading}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    ) : null}
                </Box>
            </Box>
        </Drawer>
    );
};

export default WorkOrderDetailsDrawer;
