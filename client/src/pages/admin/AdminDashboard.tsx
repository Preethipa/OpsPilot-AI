
import { useEffect } from "react";

import {
    Alert,
    Box,
    CircularProgress,
    Grid,
    Typography,
    Chip
} from "@mui/material";

import {
    Inventory2Rounded,
    BusinessRounded,
    AssignmentRounded,
    PeopleAltRounded,
    AdminPanelSettingsRounded,
    WarningAmberRounded,
} from "@mui/icons-material";

import DashboardLayout from "../../layouts/DashboardLayout";

import StatCard from "../../components/dashboard/StatCard";
import WorkOrderChart from "../../components/dashboard/WorkOrderChart";
import WorkOrderStatusChart from "../../components/dashboard/WorkOrderStatusChart";
import RecentWorkOrders from "../../components/dashboard/RecentWorkOrders";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchAdminDashboard } from "../../store/thunks/dashboardThunk";
import TechnicianWorkload from "../../components/dashboard/TechnicianWorkload";

function AdminDashboard() {
    const dispatch = useAppDispatch();

    const { data, loading, error } = useAppSelector(
        (state) => state.dashboard
    );

    useEffect(() => {
        dispatch(fetchAdminDashboard());
    }, [dispatch]);

    const completionRate =
        data && data.stats.totalWorkOrders > 0
            ? Math.round(
                (data.workOrderStatus.completed /
                    data.stats.totalWorkOrders) *
                100
            )
            : 0;

    return (
        <DashboardLayout>
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "1600px",
                    mx: "auto",
                    pb: 1,
                }}
            >
                {/* Error State */}
                {error && (
                    <Alert severity="error" sx={{ mb: 1.5, py: 0 }}>
                        {error}
                    </Alert>
                )}

                {/* Loading State */}
                {loading && !data && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            minHeight: 250,
                        }}
                    >
                        <CircularProgress size={30} />
                    </Box>
                )}

                {/* Dashboard Content */}
                {data && (
                    <>
                        {/* Business Overview */}
                        {/* Business Overview */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: { xs: 1, sm: 1.5 },
                                position: "relative",
                                overflow: "hidden",
                                borderRadius: 2,
                                px: { xs: 1.2, sm: 2 },
                                py: { xs: 1.2, sm: 1.5 },
                                mb: 1.5,
                                width: "100%",
                            }}
                        >
                            <Box
                                sx={{
                                    width: { xs: 32, sm: 34 },
                                    height: { xs: 32, sm: 34 },
                                    flexShrink: 0,
                                    display: "grid",
                                    placeItems: "center",
                                    borderRadius: 2,
                                    bgcolor: "rgba(11, 115, 219, 0.14)",
                                }}
                            >
                                <AdminPanelSettingsRounded
                                    sx={{ fontSize: 19, color: "#7567F5" }}
                                />
                            </Box>

                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: { xs: 15, sm: 17, md: 19 },
                                        fontWeight: 800,
                                        letterSpacing: -0.4,
                                        lineHeight: 1.3,
                                    }}
                                >
                                    Operations Overview
                                </Typography>

                                <Typography
                                    sx={{
                                        fontSize: { xs: 9, sm: 10, md: 11 },
                                        color: "#56627A",
                                        mt: 0.3,
                                        lineHeight: 1.4,
                                    }}
                                >
                                    Admin Workspace · Manage your operations in one place
                                </Typography>
                            </Box>
                        </Box>

                        {/* Statistics */}
                        <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
                            <Grid size={{ xs: 6, md: 3 }}>
                                <StatCard
                                    title="Total Assets"
                                    value={data.stats.totalAssets}
                                    subtitle="Registered assets"
                                    icon={<Inventory2Rounded />}
                                    iconColor="#7567F5"
                                    iconBackground="#F0EEFF"
                                />
                            </Grid>

                            <Grid size={{ xs: 6, md: 3 }}>
                                <StatCard
                                    title="Total Customers"
                                    value={data.stats.totalCustomers}
                                    subtitle="Registered customers"
                                    icon={<BusinessRounded />}
                                    iconColor="#168FCE"
                                    iconBackground="#E7F6FC"
                                />
                            </Grid>

                            <Grid size={{ xs: 6, md: 3 }}>
                                <StatCard
                                    title="Work Orders"
                                    value={data.stats.totalWorkOrders}
                                    subtitle="Total work orders"
                                    icon={<AssignmentRounded />}
                                    iconColor="#E99A27"
                                    iconBackground="#FFF4E3"
                                />
                            </Grid>

                            <Grid size={{ xs: 6, md: 3 }}>
                                <StatCard
                                    title="Technicians"
                                    value={data.stats.activeTechnicians}
                                    subtitle="Active technicians"
                                    icon={<PeopleAltRounded />}
                                    iconColor="#20B486"
                                    iconBackground="#E5F8F1"
                                />
                            </Grid>
                        </Grid>

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: data.stats.overdueWorkOrders > 0 ? 12 : 6 }}>
                                {/* Completion Rate */}
                                <Box
                                    sx={{
                                        bgcolor: "#FFFFFF",
                                        borderRadius: 2,
                                        p: 1.5,
                                        mb: 1.5,
                                        border: "1px solid #EEF0F5",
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
                                        <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#18233D" }}>
                                            Work Order Completion Rate
                                        </Typography>

                                        <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#20B486" }}>
                                            {completionRate}%
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            height: 7,
                                            bgcolor: "#E9EDF4",
                                            borderRadius: 5,
                                            overflow: "hidden",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: `${completionRate}%`,
                                                height: "100%",
                                                bgcolor: "#20B486",
                                                borderRadius: 5,
                                                transition: "width 0.4s ease",
                                            }}
                                        />
                                    </Box>

                                    <Typography sx={{ fontSize: 10, color: "#929CAF", mt: 0.7 }}>
                                        Completed work orders compared with total work orders
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                {/* Overdue Work Orders */}
                                {data.stats.overdueWorkOrders > 0 && (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 1,
                                            flexWrap: "wrap",
                                            bgcolor: "#FFF8ED",
                                            border: "1px solid #FDE7C3",
                                            borderRadius: 2,
                                            px: 1.5,
                                            py: 1,
                                            mb: 1.5,
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <WarningAmberRounded
                                                sx={{ fontSize: 19, color: "#D97706" }}
                                            />

                                            <Box>
                                                <Typography
                                                    sx={{ fontSize: 12, fontWeight: 700, color: "#92400E" }}
                                                >
                                                    Overdue Work Orders
                                                </Typography>

                                                <Typography sx={{ fontSize: 10, color: "#A16207" }}>
                                                    Work orders past their due date
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Chip
                                            label={`${data.stats.overdueWorkOrders} Overdue`}
                                            size="small"
                                            sx={{
                                                height: 23,
                                                bgcolor: "#FEEBC8",
                                                color: "#92400E",
                                                fontSize: 10,
                                                fontWeight: 700,
                                            }}
                                        />
                                    </Box>
                                )}
                            </Grid>
                        </Grid>




                        {/* Performance Analytics */}
                        <Box sx={{ mb: 0.8 }}>
                            <Typography
                                sx={{
                                    fontSize: 14,
                                    fontWeight: 800,
                                    color: "#172033",
                                }}
                            >
                                Performance Analytics
                            </Typography>
                            <Typography sx={{ fontSize: 10, color: "#929CAF" }}>
                                Work order trends and current workload
                            </Typography>
                        </Box>

                        {/* Charts */}
                        <Grid
                            container
                            spacing={1.2}
                            sx={{ mb: 1.5, alignItems: "stretch" }}
                        >
                            <Grid size={{ xs: 12, md: 5 }}>
                                <WorkOrderChart data={data.monthlyWorkOrders} />
                            </Grid>

                            <Grid size={{ xs: 12, md: 3.5 }}>
                                <WorkOrderStatusChart
                                    status={data.workOrderStatus}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 3.5 }}>
                                <TechnicianWorkload data={data.technicianWorkload} />
                            </Grid>
                        </Grid>


                        {/* Recent Work Orders */}
                        <RecentWorkOrders data={data.recentWorkOrders} />
                    </>
                )}
            </Box>
        </DashboardLayout>
    );
}

export default AdminDashboard;
