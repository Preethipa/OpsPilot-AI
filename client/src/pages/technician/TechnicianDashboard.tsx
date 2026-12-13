
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    CircularProgress,
    Grid,
    Typography,
    Card,
    CardContent,
    Chip,
} from "@mui/material";

import {
    EngineeringRounded,
    AssignmentRounded,
    PlayCircleOutlineRounded,
    PauseCircleOutlineRounded,
    CheckCircleOutlineRounded,
    EventAvailableRounded,
    AccessTimeRounded
} from "@mui/icons-material";

import DashboardLayout from "../../layouts/DashboardLayout";

import StatCard from "../../components/dashboard/StatCard";
import WorkOrderPriorityChart from "../../components/dashboard/WorkOrderPriorityChart";
import RecentWorkOrders from "../../components/dashboard/RecentWorkOrders";

import workOrderService from "../../services/workOrderService";

import type {
    WorkOrder,
    WorkOrderPriority,
} from "../../types/workOrder.types";

import type { RecentWorkOrder } from "../../types/dashboard.types";

import { useAppSelector } from "../../store/hooks";
import StatusChip from "../../components/common/StatusChip";

interface RecentActivity {
    _id: string;
    action: string;
    description: string;
    performedByName: string;
    performedByRole: string;
    createdAt: string;
    workOrder: string;
}

interface RecentActivity {
    _id: string;
    action: string;
    description: string;
    performedByName: string;
    performedByRole: string;
    createdAt: string;
    workOrder: string;
    workOrderNumber?: string;
}

function TechnicianDashboard() {
    const { user } = useAppSelector((state) => state.auth);

    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
    const [activityLoading, setActivityLoading] = useState(false);

    useEffect(() => {
        let active = true;

        const fetchWorkOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await workOrderService.getWorkOrders();

                setWorkOrders(response)
                await fetchRecentActivities(response)
                if (active) {
                    setWorkOrders(response);
                }
            } catch {
                if (active) {
                    setError("Unable to load your work orders. Please try again.");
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

    const countByStatus = (status: string) =>
        workOrders.filter((order) => order.status === status).length;

    const countByPriority = (priority: WorkOrderPriority) =>
        workOrders.filter((order) => order.priority === priority).length;

    const prioritySummary = {
        low: countByPriority("low"),
        medium: countByPriority("medium"),
        high: countByPriority("high"),
        urgent: countByPriority("urgent"),
    };

    const summaryCards = [
        {
            title: "My Work Orders",
            value: workOrders.length,
            subtitle: "Assigned to me",
            icon: <AssignmentRounded />,
            iconColor: "#7567F5",
            iconBackground: "#F0EEFF",
        },
        {
            title: "In Progress",
            value: countByStatus("in_progress"),
            subtitle: "Currently working",
            icon: <PlayCircleOutlineRounded />,
            iconColor: "#7567F5",
            iconBackground: "#F0EEFF",
        },
        {
            title: "On Hold",
            value: countByStatus("on_hold"),
            subtitle: "Temporarily paused",
            icon: <PauseCircleOutlineRounded />,
            iconColor: "#E99A27",
            iconBackground: "#FFF4E3",
        },
        {
            title: "Completed",
            value: countByStatus("completed"),
            subtitle: "Successfully completed",
            icon: <CheckCircleOutlineRounded />,
            iconColor: "#20B486",
            iconBackground: "#E5F8F1",
        },
    ];

    const recentWorkOrders: RecentWorkOrder[] = [...workOrders]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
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

    const getLocalDateKey = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const today = getLocalDateKey(new Date());

    const todaysWorkOrders = workOrders
        .filter((order) => {
            if (!order.scheduledDate) return false;

            // Keep the date portion returned by the API.
            return String(order.scheduledDate).slice(0, 10) === today;
        })
        .sort(
            (a, b) =>
                new Date(a.scheduledDate!).getTime() -
                new Date(b.scheduledDate!).getTime()
        );

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    const nextSevenDays = new Date(todayDate);
    nextSevenDays.setDate(todayDate.getDate() + 7);

    const upcomingDueWorkOrders = workOrders
        .filter((order) => {
            if (
                !order.dueDate ||
                order.status === "completed" ||
                order.status === "cancelled"
            ) {
                return false;
            }

            const dueDate = new Date(order.dueDate);
            dueDate.setHours(0, 0, 0, 0);

            return dueDate <= nextSevenDays;
        })
        .sort(
            (a, b) =>
                new Date(a.dueDate!).getTime() -
                new Date(b.dueDate!).getTime()
        );

    const fetchRecentActivities = async (orders: WorkOrder[]) => {
        try {
            setActivityLoading(true);

            const responses = await Promise.all(
                orders.map((order) =>
                    workOrderService.getWorkOrderActivities(order._id)
                )
            );

            const workOrderMap = new Map(
                orders.map((order) => [order._id, order.workOrderNumber])
            );

            const activities = responses.flatMap(
                (response) =>
                    (response.activities ?? []).map((activity: RecentActivity) => ({
                        ...activity,
                        workOrderNumber:
                            workOrderMap.get(activity.workOrder) ?? "Work Order",
                    }))
            );

            const sortedActivities = activities
                .sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                )
                .slice(0, 8);

            setRecentActivities(sortedActivities);
        } catch (error) {
            console.error("Failed to fetch recent activities:", error);
        } finally {
            setActivityLoading(false);
        }
    };

    const formatActivityTime = (date: string) => {
        const activityDate = new Date(date);
        const now = new Date();

        const diffInSeconds = Math.floor(
            (now.getTime() - activityDate.getTime()) / 1000
        );

        if (diffInSeconds < 60) return "Just now";

        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes} min ago`;

        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} hr ago`;

        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays === 1) return "Yesterday";
        if (diffInDays < 7) return `${diffInDays} days ago`;

        return activityDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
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
                {/* Dashboard Header */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        flexWrap: "wrap",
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
                            bgcolor: "rgba(22, 143, 206, 0.12)",
                        }}
                    >
                        <EngineeringRounded
                            sx={{ fontSize: 19, color: "#168FCE" }}
                        />
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: { xs: 16, sm: 17, md: 19 },
                                fontWeight: 800,
                                letterSpacing: -0.4,
                                lineHeight: 1.3,
                            }}
                        >
                            Technician Overview
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: { xs: 10, sm: 11 },
                                color: "#56627A",
                                mt: 0.2,
                            }}
                        >
                            Technician Workspace · Welcome back, {user?.name}
                        </Typography>
                    </Box>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 1.5, py: 0 }}>
                        {error}
                    </Alert>
                )}

                {loading ? (
                    <Box
                        sx={{
                            minHeight: 250,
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
                                <Grid
                                    key={card.title}
                                    size={{ xs: 6, md: 3 }}
                                >
                                    <StatCard {...card} />
                                </Grid>
                            ))}
                        </Grid>

                        <Grid container spacing={1.5}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                {/* Today's Schedule */}
                                <Card
                                    elevation={0}
                                    sx={{
                                        mb: 1.2,
                                        border: "1px solid #EEF0F6",
                                        borderRadius: 2.5,
                                    }}
                                >
                                    <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                mb: 1.2,
                                            }}
                                        >
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <EventAvailableRounded
                                                    sx={{ fontSize: 19, color: "#168FCE" }}
                                                />
                                                <Box>
                                                    <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
                                                        Today's Schedule
                                                    </Typography>
                                                    <Typography sx={{ fontSize: 10, color: "#929CAF" }}>
                                                        Work orders scheduled for today
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Chip
                                                label={`${todaysWorkOrders.length} Tasks`}
                                                size="small"
                                                variant="outlined"
                                                color="primary"
                                                sx={{ height: 22, fontSize: 10 }}
                                            />
                                        </Box>

                                        {todaysWorkOrders.length === 0 ? (
                                            <Box sx={{ py: 2, textAlign: "center" }}>
                                                <EventAvailableRounded
                                                    sx={{ fontSize: 28, color: "#CBD5E1", mb: 0.5 }}
                                                />
                                                <Typography sx={{ fontSize: 11, color: "#64748B" }}>
                                                    No work orders scheduled for today.
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: 0.2,
                                                    maxHeight: 100,
                                                    overflowY: "auto",
                                                    overflowX: "hidden",
                                                    pr: 0.5,
                                                }}
                                            >
                                                {todaysWorkOrders.map((order) => (
                                                    <Box
                                                        key={order._id}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: { xs: "flex-start", sm: "center" },
                                                            justifyContent: "space-between",
                                                            flexWrap: "wrap",
                                                            width: "100%",
                                                            gap: 1,
                                                            p: 1,
                                                            borderRadius: 1.5,
                                                            bgcolor: "#F8FAFC",
                                                        }}
                                                    >
                                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                                            <Typography
                                                                sx={{
                                                                    fontSize: 11,
                                                                    fontWeight: 700,
                                                                    color: "#18233D",
                                                                }}
                                                            >
                                                                {order.workOrderNumber} · {order.title}
                                                            </Typography>

                                                            <Typography
                                                                sx={{
                                                                    fontSize: 10,
                                                                    color: "#64748B",
                                                                    mt: 0.3,
                                                                }}
                                                                noWrap
                                                            >
                                                                {typeof order.customer === "object"
                                                                    ? order.customer?.customerName
                                                                    : "Customer unavailable"}
                                                                {" · "}
                                                                {typeof order.asset === "object"
                                                                    ? order.asset?.assetName
                                                                    : "Asset unavailable"}
                                                            </Typography>
                                                        </Box>

                                                        <Box
                                                            sx={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: 0.5,
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            <AccessTimeRounded
                                                                sx={{ fontSize: 13, color: "#64748B" }}
                                                            />
                                                            <Typography sx={{ fontSize: 10, color: "#64748B" }}>
                                                                Today
                                                            </Typography>
                                                            <StatusChip status={order.status} />
                                                        </Box>
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </CardContent>
                                </Card>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                {/* Upcoming Due Work Orders */}
                                <Card
                                    elevation={0}
                                    sx={{
                                        mb: 1.2,
                                        border: "1px solid #EEF0F6",
                                        borderRadius: 2.5,
                                    }}
                                >
                                    <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                mb: 1.2,
                                            }}
                                        >
                                            <Box>
                                                <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
                                                    Upcoming Due Work Orders
                                                </Typography>
                                                <Typography sx={{ fontSize: 10, color: "#929CAF" }}>
                                                    Overdue and upcoming deadlines
                                                </Typography>
                                            </Box>

                                            <Chip
                                                label={`${upcomingDueWorkOrders.length} Tasks`}
                                                size="small"
                                                variant="outlined"
                                                color="warning"
                                                sx={{ height: 22, fontSize: 10 }}
                                            />
                                        </Box>

                                        {upcomingDueWorkOrders.length === 0 ? (
                                            <Typography
                                                sx={{
                                                    py: 2,
                                                    textAlign: "center",
                                                    fontSize: 11,
                                                    color: "#64748B",
                                                }}
                                            >
                                                No upcoming deadlines.
                                            </Typography>
                                        ) : (
                                            <Box sx={{
                                            display: "flex",
                                                    flexDirection: "column",
                                                    gap: 0.2,
                                                    maxHeight: 100,
                                                    overflowY: "auto",
                                                    overflowX: "hidden",
                                                 }}>
                                                {upcomingDueWorkOrders.map((order) => {
                                                    const dueDate = new Date(order.dueDate!);
                                                    dueDate.setHours(0, 0, 0, 0);

                                                    const isOverdue = dueDate < todayDate;
                                                    const isDueToday = dueDate.getTime() === todayDate.getTime();

                                                    return (
                                                        <Box
                                                            key={order._id}
                                                            sx={{
                                                                display: "flex",
                                                                justifyContent: "space-between",
                                                                alignItems: "center",
                                                                gap: 1.5,
                                                                p: 1,
                                                                borderRadius: 1.5,
                                                                bgcolor: "#F8FAFC",
                                                            }}
                                                        >
                                                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                                                <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                                                                    {order.workOrderNumber} · {order.title}
                                                                </Typography>

                                                                <Typography sx={{ fontSize: 10, color: "#64748B" }}>
                                                                    Due: {dueDate.toLocaleDateString("en-IN", {
                                                                        day: "2-digit",
                                                                        month: "short",
                                                                        year: "numeric",
                                                                    })}
                                                                </Typography>
                                                            </Box>

                                                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                                                                <Chip
                                                                    label={
                                                                        isOverdue
                                                                            ? "Overdue"
                                                                            : isDueToday
                                                                                ? "Due Today"
                                                                                : "Upcoming"
                                                                    }
                                                                    size="small"
                                                                    color={
                                                                        isOverdue
                                                                            ? "error"
                                                                            : isDueToday
                                                                                ? "warning"
                                                                                : "info"
                                                                    }
                                                                    sx={{ height: 21, fontSize: 9 }}
                                                                />

                                                                <StatusChip status={order.status} />
                                                            </Box>
                                                        </Box>
                                                    );
                                                })}
                                              
                                            </Box>
                                        )}
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>


                        <Grid container spacing={1.5}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Card
                                    sx={{
                                        borderRadius: 2,
                                        border: "1px solid #E8ECF3",
                                        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
                                    }}
                                >
                                    <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                mb: 1.5,
                                            }}
                                        >
                                            <Box>
                                                <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#172B4D" }}>
                                                    Recent Activity
                                                </Typography>
                                                <Typography sx={{ fontSize: 11, color: "#8492A6" }}>
                                                    Latest updates on your work orders
                                                </Typography>
                                            </Box>

                                            <Chip
                                                label={`${recentActivities.length} Activities`}
                                                size="small"
                                                sx={{ fontSize: 10, height: 22, bgcolor: "#F0EEFF", color: "#7567F5" }}
                                            />
                                        </Box>

                                        {activityLoading ? (
                                            <CircularProgress size={22} />
                                        ) : recentActivities.length === 0 ? (
                                            <Typography sx={{ fontSize: 12, color: "#8492A6", py: 2 }}>
                                                No recent activity available.
                                            </Typography>
                                        ) : (
                                            <Box sx={{ maxHeight: 160, overflowY: "auto" }}>
                                                {recentActivities.map((activity, index) => (
                                                    <Box
                                                        key={activity._id}
                                                        sx={{
                                                            display: "flex",
                                                            gap: 1.2,
                                                            py: 1,
                                                            borderBottom:
                                                                index !== recentActivities.length - 1
                                                                    ? "1px solid #F0F2F6"
                                                                    : "none",
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: 30,
                                                                height: 30,
                                                                borderRadius: "50%",
                                                                bgcolor: "#F0EEFF",
                                                                color: "#7567F5",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            <AssignmentRounded sx={{ fontSize: 16 }} />
                                                        </Box>

                                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    flexWrap: "wrap",
                                                                    columnGap: 1,
                                                                    rowGap: 0.3,
                                                                }}
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        fontSize: 10,
                                                                        color: "#7567F5",
                                                                        fontWeight: 600,
                                                                    }}
                                                                >
                                                                    {activity.workOrderNumber}
                                                                </Typography>
                                                                <Typography
                                                                    sx={{
                                                                        fontSize: 12,
                                                                        fontWeight: 600,
                                                                        color: "#344054",
                                                                    }}
                                                                >
                                                                    - {activity.description}
                                                                </Typography>


                                                            </Box>

                                                            <Typography sx={{ fontSize: 10, color: "#8492A6", mt: 0.3 }}>
                                                                {activity.performedByName} ·{" "}
                                                                {formatActivityTime(activity.createdAt)}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <WorkOrderPriorityChart subTitle=""
                                    priority={prioritySummary}
                                />
                            </Grid>
                        </Grid>





                        {/* Priority Analytics */}


                        <Box sx={{ mt: 1 }}>
                            <RecentWorkOrders subTitle='' data={recentWorkOrders} viewAllPath="/technician/work-orders" />
                        </Box>
                    </>
                )}
            </Box>
        </DashboardLayout>
    );
}

export default TechnicianDashboard;
