
import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Chip,
    CircularProgress,
    Grid,
    Typography,
} from "@mui/material";
import {
    AssignmentRounded,
    HourglassTopRounded,
    PlayCircleOutlineRounded,
    CheckCircleOutlineRounded,
    AnalyticsRounded,
    WarningAmberRounded
} from "@mui/icons-material";
import WorkOrderPriorityChart from "../../components/dashboard/WorkOrderPriorityChart";
import WorkOrderStatusChart from "../../components/dashboard/WorkOrderStatusChart";
import type { RecentWorkOrder } from "../../types/dashboard.types";
import { useAppSelector } from "../../store/hooks";
import DashboardLayout from "../../layouts/DashboardLayout";
import workOrderService from "../../services/workOrderService";
import type {
    WorkOrder,
    WorkOrderStatus,
    WorkOrderPriority,
    WorkOrderStatusSummary,
} from "../../types/workOrder.types";
import StatCard from "../../components/dashboard/StatCard";
import RecentWorkOrders from "../../components/dashboard/RecentWorkOrders";

function ManagerDashboard() {
    const { user } = useAppSelector((state) => state.auth);

    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const countByStatus = (status: WorkOrderStatus) =>
        workOrders.filter((order) => order.status === status).length;

    const countByPriority = (priority: WorkOrderPriority) =>
        workOrders.filter((order) => order.priority === priority).length;

    // Completion Rate
    const totalWorkOrders = workOrders.length;
    const completedWorkOrders = countByStatus("completed");

    const completionRate =
        totalWorkOrders > 0
            ? Math.round((completedWorkOrders / totalWorkOrders) * 100)
            : 0;

    // Overdue Work Orders
    const today = new Date();
    const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const overdueWorkOrders = workOrders.filter((order) => {
        if (!order.dueDate) return false;

        const isActive =
            order.status !== "completed" &&
            order.status !== "cancelled";

        const dueDateKey = order.dueDate.slice(0, 10);

        return isActive && dueDateKey < todayKey;
    });

    const overdueCount = overdueWorkOrders.length;


    const statusSummary: WorkOrderStatusSummary = {
        open: countByStatus("open"),
        assigned: countByStatus("assigned"),
        inProgress: countByStatus("in_progress"),
        onHold: countByStatus("on_hold"),
        completed: countByStatus("completed"),
        cancelled: countByStatus("cancelled"),
    };
    const prioritySummary = {
        low: countByPriority("low"),
        medium: countByPriority("medium"),
        high: countByPriority("high"),
        urgent: countByPriority("urgent"),
    };

    useEffect(() => {
        let active = true;

        const fetchWorkOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await workOrderService.getWorkOrders();

                if (active) {
                    setWorkOrders(data);
                }
            } catch {
                if (active) {
                    setError("Unable to load dashboard data. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchWorkOrders();

        return () => {
            active = false;
        };
    }, []);

    const recentWorkOrders: RecentWorkOrder[] = [...workOrders]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 6)
        .map((order) => ({
            id: order._id,
            workOrderNumber: order.workOrderNumber,
            title: order.title,

            customerName:
                typeof order.customer === "object" && order.customer
                    ? order.customer.customerName
                    : "—",

            assetName:
                typeof order.asset === "object" && order.asset
                    ? order.asset.assetName
                    : "—",

            assetCode:
                typeof order.asset === "object" && order.asset
                    ? order.asset.assetCode
                    : "—",

            assignedTechnicianName:
                typeof order.assignedTechnician === "object" &&
                    order.assignedTechnician
                    ? order.assignedTechnician.name
                    : "Unassigned",

            priority: order.priority,
            status: order.status,
            createdAt: order.createdAt,
        }));

    const summaryCards = [
        {
            title: "Total Work Orders",
            value: workOrders?.length,
            subtitle: "All registered work orders",
            icon: <AssignmentRounded />,
            iconColor: "#2563EB",
            iconBackground: "#EFF6FF",
        },
        {
            title: "Open Work Orders",
            value: statusSummary.open,
            subtitle: "Waiting for assignment",
            icon: <HourglassTopRounded />,
            iconColor: "#D97706",
            iconBackground: "#FFFBEB",
        },
        {
            title: "In Progress",
            value: statusSummary.inProgress,
            subtitle: "Currently being handled",
            icon: <PlayCircleOutlineRounded />,
            iconColor: "#7C3AED",
            iconBackground: "#F5F3FF",
        },
        {
            title: "Completed",
            value: statusSummary.completed,
            subtitle: "Successfully completed",
            icon: <CheckCircleOutlineRounded />,
            iconColor: "#059669",
            iconBackground: "#ECFDF5",
        },
    ];

    return (
        <DashboardLayout>
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "1600px",
                    mx: "auto",
                    pb: 0.5,
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        flexWrap: "wrap",
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: 2,
                        px: { xs: 1, sm: 2 },
                        py: 1,
                        mb: 1,
                    }}
                >
                    <Box
                        sx={{
                            width: 34,
                            height: 34,
                            flexShrink: 0,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 2,
                            bgcolor: "rgba(11, 115, 219, 0.14)",
                        }}
                    >
                        <AnalyticsRounded sx={{ fontSize: 19, color: "#168FCE" }} />
                    </Box>

                    <Box sx={{ position: "relative", zIndex: 1, minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: { xs: 16, sm: 17, md: 19 },
                                fontWeight: 800,
                                letterSpacing: -0.4,
                                lineHeight: 1.3,
                            }}
                        >
                            Manager Overview
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: { xs: 10, sm: 11 },
                                color: "#56627A",
                                mt: 0.2,
                            }}
                        >
                            Welcome back, {user?.name}. Here's your operations overview.
                        </Typography>
                    </Box>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {loading ? (
                    <Box
                        sx={{
                            minHeight: 300,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CircularProgress size={28} />
                    </Box>
                ) : (
                    <>
                        {/* Summary Cards */}
                        <Grid container spacing={1.2} sx={{ mb: 1.2 }}>
                            {summaryCards.map((card) => (
                                <Grid key={card.title} size={{ xs: 6, sm: 6, md: 3 }}>
                                    <StatCard
                                        title={card.title}
                                        value={card.value}
                                        subtitle={card.subtitle}
                                        icon={card.icon}
                                        iconColor={card.iconColor}
                                        iconBackground={card.iconBackground}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        {/* Completion Rate */}
                        <Grid container >
                            <Grid size={{ xs: 12, sm: overdueCount > 0 ? 6 : 12 }}>
                                <Box
                                    sx={{
                                        mb: 1.2,
                                        p: 1.5,
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #EEF0F6",
                                        borderRadius: 2.5,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: 1,
                                            mb: 1,
                                        }}
                                    >
                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 800,
                                                    color: "#18233D",
                                                }}
                                            >
                                                Work Order Completion Rate
                                            </Typography>

                                            <Typography sx={{ fontSize: 10, color: "#929CAF" }}>
                                                Completed work orders against total work orders
                                            </Typography>
                                        </Box>

                                        <Typography
                                            sx={{
                                                fontSize: 19,
                                                fontWeight: 800,
                                                color: "#059669",
                                            }}
                                        >
                                            {completionRate}%
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            height: 8,
                                            bgcolor: "#ECFDF5",
                                            borderRadius: 5,
                                            overflow: "hidden",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: `${completionRate}%`,
                                                height: "100%",
                                                bgcolor: "#059669",
                                                borderRadius: 5,
                                                transition: "width 0.3s ease",
                                            }}
                                        />
                                    </Box>

                                    <Typography
                                        sx={{
                                            mt: 0.7,
                                            fontSize: 9,
                                            color: "#64748B",
                                        }}
                                    >
                                        {completedWorkOrders} of {totalWorkOrders} work orders completed
                                    </Typography>
                                </Box>

                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                {/* Overdue Work Orders Alert */}
                                {overdueCount > 0 && (
                                    <Alert
                                        severity="warning"
                                        icon={<WarningAmberRounded />}
                                        sx={{
                                            mb: 1.2,
                                            py: 0.3,
                                            borderRadius: 2,
                                            alignItems: "center",
                                            "& .MuiAlert-message": {
                                                width: "100%",
                                            },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: { xs: "flex-start", sm: "center" },
                                                justifyContent: "space-between",
                                                flexWrap: "wrap",
                                                gap: 0.5,
                                            }}
                                        >
                                            <Box>
                                                <Typography sx={{ fontSize: 11, fontWeight: 800 }}>
                                                    Overdue Work Orders
                                                </Typography>

                                                <Typography sx={{ fontSize: 10 }}>
                                                    {overdueCount} active work order
                                                    {overdueCount !== 1 ? "s are" : " is"} past the due date.
                                                </Typography>
                                            </Box>

                                            <Chip
                                                label={`${overdueCount} Overdue`}
                                                size="small"
                                                color="warning"
                                                sx={{
                                                    height: 22,
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                }}
                                            />
                                        </Box>
                                    </Alert>
                                )}
                                {/* Overdue Work Orders Alert */}
                                {overdueCount > 0 && (
                                    <Alert
                                        severity="warning"
                                        icon={<WarningAmberRounded />}
                                        sx={{
                                            mb: 1.2,
                                            py: 0.3,
                                            borderRadius: 2,
                                            alignItems: "center",
                                            "& .MuiAlert-message": {
                                                width: "100%",
                                            },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: { xs: "flex-start", sm: "center" },
                                                justifyContent: "space-between",
                                                flexWrap: "wrap",
                                                gap: 0.5,
                                            }}
                                        >
                                            <Box>
                                                <Typography sx={{ fontSize: 11, fontWeight: 800 }}>
                                                    Overdue Work Orders
                                                </Typography>

                                                <Typography sx={{ fontSize: 10 }}>
                                                    {overdueCount} active work order
                                                    {overdueCount !== 1 ? "s are" : " is"} past the due date.
                                                </Typography>
                                            </Box>

                                            <Chip
                                                label={`${overdueCount} Overdue`}
                                                size="small"
                                                color="warning"
                                                sx={{
                                                    height: 22,
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                }}
                                            />
                                        </Box>
                                    </Alert>
                                )}

                            </Grid>
                        </Grid>



                        {/* Charts */}
                        <Grid
                            container
                            spacing={1.2}
                            sx={{ mb: 1.2, alignItems: "stretch" }}
                        >
                            <Grid size={{ xs: 12, md: 6 }}>
                                <WorkOrderStatusChart subTitle='' status={statusSummary} />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <WorkOrderPriorityChart subTitle='' priority={prioritySummary} />
                            </Grid>
                        </Grid>

                        {/* Recent Work Orders */}
                        <RecentWorkOrders subTitle='' data={recentWorkOrders} viewAllPath='' />
                    </>
                )}
            </Box>
        </DashboardLayout>
    );
}

export default ManagerDashboard;
