
import { useEffect } from "react";

import {
    Alert,
    Box,
    CircularProgress,
    Grid,
    Typography,
} from "@mui/material";

import {
    Inventory2Rounded,
    BusinessRounded,
    AssignmentRounded,
    PeopleAltRounded,
    AutoAwesomeRounded,
} from "@mui/icons-material";

import DashboardLayout from "../../layouts/DashboardLayout";

import StatCard from "../../components/dashboard/StatCard";
import WorkOrderChart from "../../components/dashboard/WorkOrderChart";
import WorkOrderStatusChart from "../../components/dashboard/WorkOrderStatusChart";
import RecentWorkOrders from "../../components/dashboard/RecentWorkOrders";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchAdminDashboard } from "../../store/thunks/dashboardThunk";

function AdminDashboard() {
    const dispatch = useAppDispatch();

    const { data, loading, error } = useAppSelector(
        (state) => state.dashboard
    );

    useEffect(() => {
        dispatch(fetchAdminDashboard());
    }, [dispatch]);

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
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                position: "relative",
                                overflow: "hidden",
                                borderRadius: 2,
                                px: 2,
                                py: 1.5,
                                mb: 1.5,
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
                                <AutoAwesomeRounded sx={{ fontSize: 19, color: "#0B73DB" }} />
                            </Box>

                            <Box sx={{ position: "relative", zIndex: 1, minWidth: 0 }}>
                                <Typography
                                    sx={{
                                        fontSize: { xs: 16, md: 19 },
                                        fontWeight: 800,
                                        letterSpacing: -0.4,
                                        lineHeight: 1.3,
                                    }}
                                >
                                    Operations Overview
                                </Typography>

                                <Typography
                                    sx={{
                                        fontSize: 10,
                                        color: "#56627A",
                                        mt: 0.2,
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
                            <Grid size={{ xs: 12, md: 7 }}>
                                <WorkOrderChart data={data.monthlyWorkOrders} />
                            </Grid>

                            <Grid size={{ xs: 12, md: 5 }}>
                                <WorkOrderStatusChart
                                    status={data.workOrderStatus}
                                />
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
