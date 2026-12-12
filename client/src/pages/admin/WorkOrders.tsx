
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import {
    AssignmentRounded,
    SearchRounded,
    DeleteOutlineRounded,
    RefreshRounded,
    PendingActionsRounded,
    AutorenewRounded,
    CheckCircleOutlineRounded,
    VisibilityOutlined,
    EditOutlined,
    AddOutlined
} from "@mui/icons-material";
import { useMediaQuery, useTheme } from "@mui/material";
import workOrderService from "../../services/workOrderService";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";

import WorkOrderFormDialog from "../../components/workOrders/WorkOrderFormDialog";
import PriorityLabel from "../../components/common/PriorityLabel";
import StatusChip from "../../components/common/StatusChip";
import WorkOrderDetailsDrawer from "../../components/workOrders/WorkOrderDetailsDrawer";

import {
    canEditWorkOrder,
    canDeleteWorkOrder,
    getEditDisabledReason,
    getDeleteDisabledReason,
} from "../../utils/workOrderPermissions";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import type { WorkOrder } from "../../types/workOrder.types";
import "react-confirm-alert/src/react-confirm-alert.css";
import { showConfirmDialog } from "../../utils/confirmDialog";
import { toast } from "react-toastify";

// TABLE CELL STYLE
const compactCell = {
    py: 0.8,
    px: 1.2,
    whiteSpace: "nowrap",
} as const;

// ERROR HANDLING
function getErrorMessage(error: unknown): string {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            }
        ).response;

        return response?.data?.message || "Unable to complete the request.";
    }

    return error instanceof Error
        ? error.message
        : "Something went wrong. Please try again.";
}

// CUSTOMER NAME
function getCustomerName(customer: WorkOrder["customer"]): string {
    if (typeof customer === "string") return customer || "—";

    return customer?.companyName || customer?.customerName || "—";
}

// ASSET NAME
function getAssetName(asset: WorkOrder["asset"]): string {
    if (typeof asset === "string") return asset || "—";

    return asset?.assetName || "—";
}

// ASSET CODE
function getAssetCode(asset: WorkOrder["asset"]): string {
    if (typeof asset === "string") return "";

    return asset?.assetCode || "";
}

// TECHNICIAN NAME
function getTechnicianName(
    technician: WorkOrder["assignedTechnician"]
): string {
    if (!technician) return "Unassigned";

    if (typeof technician === "string") return technician;

    return technician.name || "Unassigned";
}

// DATE FORMAT
function formatDate(date?: string): string {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function WorkOrders() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");

    const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
    const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(null);

    const [formDialogOpen, setFormDialogOpen] = useState(false);
    const [selectedFormWorkOrderId, setSelectedFormWorkOrderId] =
        useState<string | null>(null);
    const [deletingWorkOrderId, setDeletingWorkOrderId] = useState<string | null>(null);

    const handleViewWorkOrder = (id: string) => {
        setSelectedWorkOrderId(id);
        setDetailsDrawerOpen(true);
    };

    const handleCloseDetailsDrawer = () => {
        setDetailsDrawerOpen(false);
        setSelectedWorkOrderId(null);
    };

    const handleCreateWorkOrder = () => {
        setSelectedFormWorkOrderId(null);
        setFormDialogOpen(true);
    };

    const handleEditWorkOrder = (id: string) => {
        setSelectedFormWorkOrderId(id);
        setFormDialogOpen(true);
    };

    const handleCloseFormDialog = () => {
        setFormDialogOpen(false);
        setSelectedFormWorkOrderId(null);
    };

    const handleFormSuccess = (message: string) => {
        fetchWorkOrders(); // Keep your existing refresh function here
        toast.success(message);
    };

    // FETCH WORK ORDERS
    const fetchWorkOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await workOrderService.getWorkOrders();

            setWorkOrders(response);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchWorkOrders();
    }, [fetchWorkOrders]);

    // SUMMARY STATISTICS
    const summary = useMemo(
        () => ({
            total: workOrders.length,
            open: workOrders.filter((item) => item.status === "open").length,
            inProgress: workOrders.filter(
                (item) => item.status === "in_progress"
            ).length,
            completed: workOrders.filter(
                (item) => item.status === "completed"
            ).length,
        }),
        [workOrders]
    );

    // SEARCH AND FILTER
    const filteredWorkOrders = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return workOrders.filter((order) => {
            const matchesSearch =
                !searchValue ||
                order.workOrderNumber.toLowerCase().includes(searchValue) ||
                order.title.toLowerCase().includes(searchValue) ||
                getCustomerName(order.customer).toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" || order.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" || order.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [workOrders, search, statusFilter, priorityFilter]);

    // DELETE WORK ORDER

    const handleDelete = (order: WorkOrder) => {
        showConfirmDialog({
            title: "Delete Work Order?",

            message: `Are you sure you want to delete ${order.workOrderNumber}? This action cannot be undone.`,

            confirmText: "Yes, Delete",

            confirmColor: "#dc2626",

            onConfirm: async () => {
                if (deletingWorkOrderId) return;
                try {
                    setError("");
                    setDeletingWorkOrderId(order._id);

                    await workOrderService.deleteWorkOrder(order._id);

                    setWorkOrders((previous) =>
                        previous.filter((item) => item._id !== order._id)
                    );
                    toast.success(
                        "Work order deleted successfully."
                    );
                } catch (err) {
                    setError(getErrorMessage(err));
                    toast.error(
                        err instanceof Error
                            ? err.message
                            : "Failed to delete work order."
                    );
                }
            },
        });

    };


    // RESET FILTERS
    const handleReset = () => {
        setSearch("");
        setStatusFilter("all");
        setPriorityFilter("all");

        void fetchWorkOrders();
    };

    return (
        <DashboardLayout>
            <Box sx={{ width: "100%", pb: 2 }}>
                {/* PAGE HEADER */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: { xs: "flex-start", sm: "center" },
                        justifyContent: "space-between",
                        gap: 1.5,
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: 2,
                        px: 2,
                        py: 1.5,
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
                        <AssignmentRounded sx={{ fontSize: 19, color: "#0B73DB" }} />
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            sx={{
                                fontSize: { xs: 16, md: 19 },
                                fontWeight: 800,
                                letterSpacing: -0.4,
                                lineHeight: 1.3,
                                color: "#18233D",
                            }}
                        >
                            Manage, assign, and track service operations
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 10,
                                color: "#56627A",
                                mt: 0.2,
                            }}
                        >
                            Admin Workspace · Manage and track your service operations
                        </Typography>

                        {/* XS: Button below subtitle */}
                        <Box
                            sx={{
                                display: { xs: "block", sm: "none" },
                                mt: isMobile ? 0 : 1.2,
                            }}
                        >
                            <Button
                                variant="contained"
                                startIcon={<AddOutlined />}
                                onClick={handleCreateWorkOrder}
                                sx={{
                                    bgcolor: "#4F46E5",
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    px: 2,
                                    "&:hover": {
                                        bgcolor: "#4338CA",
                                    },
                                }}
                            >
                                Create Work Order
                            </Button>
                        </Box>
                    </Box>

                    {/* SM and above: Right corner button */}
                    <Button
                        variant="contained"
                        startIcon={<AddOutlined />}
                        onClick={handleCreateWorkOrder}
                        sx={{
                            display: { xs: "none", sm: "inline-flex" },
                            flexShrink: 0,
                            bgcolor: "#4F46E5",
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2,
                            "&:hover": {
                                bgcolor: "#4338CA",
                            },
                        }}
                    >
                        Create Work Order
                    </Button>
                </Box>

                {/* STATISTICS */}
                <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Total Work Orders"
                            value={summary.total}
                            subtitle="All registered work orders"
                            icon={<AssignmentRounded />}
                            iconColor="#E99A27"
                            iconBackground="#FFF4E3"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Open"
                            value={summary.open}
                            subtitle="Awaiting assignment"
                            icon={<PendingActionsRounded />}
                            iconColor="#168FCE"
                            iconBackground="#E7F6FC"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="In Progress"
                            value={summary.inProgress}
                            subtitle="Currently being handled"
                            icon={<AutorenewRounded />}
                            iconColor="#7567F5"
                            iconBackground="#F0EEFF"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Completed"
                            value={summary.completed}
                            subtitle="Successfully completed"
                            icon={<CheckCircleOutlineRounded />}
                            iconColor="#20B486"
                            iconBackground="#E5F8F1"
                        />
                    </Grid>
                </Grid>

                {/* WORK ORDERS TABLE CARD */}
                <Paper
                    elevation={0}
                    sx={{
                        border: "1px solid #EEF0F6",
                        borderRadius: 2.5,
                        overflow: "hidden",
                        bgcolor: "#FFFFFF",
                        boxShadow: "0 3px 12px rgba(31,45,85,0.035)",
                    }}
                >
                    {/* SECTION HEADER */}
                    <Box
                        sx={{
                            px: 2,
                            py: 1.2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 2,
                            borderBottom: "1px solid #EEF0F6",
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontSize: 15,
                                    fontWeight: 800,
                                    color: "#18233D",
                                    lineHeight: 1.4,
                                }}
                            >
                                All Work Orders
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 0.3,
                                    fontSize: 11,
                                    color: "#929CAF",
                                }}
                            >
                                View and manage all service requests
                            </Typography>
                        </Box>

                        <Chip
                            label={`${filteredWorkOrders.length} Orders`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{
                                height: 23,
                                fontSize: 10,
                                fontWeight: 600,
                                flexShrink: 0,
                                "& .MuiChip-label": { px: 1 },
                            }}
                        />
                    </Box>

                    {/* SEARCH AND FILTERS */}
                    <Box
                        sx={{
                            px: 2,
                            py: 1.2,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                            borderBottom: "1px solid #EEF0F6",
                        }}
                    >
                        <TextField
                            size="small"
                            placeholder="Search work orders..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{
                                flex: 1,
                                minWidth: { xs: "100%", sm: 220 },
                                "& .MuiOutlinedInput-root": {
                                    minHeight: 38,
                                    fontSize: 12,
                                    borderRadius: 1.5,
                                    bgcolor: "#FAFBFD",
                                },
                            }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchRounded
                                                sx={{ fontSize: 18, color: "#929CAF" }}
                                            />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <FormControl
                            size="small"
                            sx={{
                                minWidth: { xs: 0, sm: 125 },
                                flex: { xs: 1, sm: "initial" },
                                "& .MuiOutlinedInput-root": {
                                    minHeight: 38,
                                    borderRadius: 1.5,
                                    bgcolor: "#FAFBFD",
                                },
                            }}
                        >
                            <Select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                sx={{ fontSize: 12 }}
                            >
                                <MenuItem value="all">All Statuses</MenuItem>
                                <MenuItem value="open">Open</MenuItem>
                                <MenuItem value="assigned">Assigned</MenuItem>
                                <MenuItem value="in_progress">In Progress</MenuItem>
                                <MenuItem value="on_hold">On Hold</MenuItem>
                                <MenuItem value="completed">Completed</MenuItem>
                                <MenuItem value="cancelled">Cancelled</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl
                            size="small"
                            sx={{
                                minWidth: { xs: 0, sm: 115 },
                                flex: { xs: 1, sm: "initial" },
                                "& .MuiOutlinedInput-root": {
                                    minHeight: 38,
                                    borderRadius: 1.5,
                                    bgcolor: "#FAFBFD",
                                },
                            }}
                        >
                            <Select
                                value={priorityFilter}
                                onChange={(event) => setPriorityFilter(event.target.value)}
                                sx={{ fontSize: 12 }}
                            >
                                <MenuItem value="all">All Priorities</MenuItem>
                                <MenuItem value="low">Low</MenuItem>
                                <MenuItem value="medium">Medium</MenuItem>
                                <MenuItem value="high">High</MenuItem>
                                <MenuItem value="urgent">Urgent</MenuItem>
                            </Select>
                        </FormControl>

                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<RefreshRounded />}
                            onClick={handleReset}
                            sx={{
                                minHeight: 38,
                                px: 1.5,
                                fontSize: 11,
                                textTransform: "none",
                                borderRadius: 1.5,
                                borderColor: "#E2E6EF",
                                color: "#56627A",
                                "&:hover": {
                                    borderColor: "#3949AB",
                                    bgcolor: "#F5F6FF",
                                },
                            }}
                        >
                            Reset
                        </Button>
                    </Box>

                    {/* ERROR MESSAGE */}
                    {error && (
                        <Alert
                            severity="error"
                            sx={{ mx: 2, mt: 1.5, fontSize: 12 }}
                        >
                            {error}
                        </Alert>
                    )}

                    {/* TABLE */}
                    {loading ? (
                        <Box
                            sx={{
                                py: 6,
                                display: "flex",
                                justifyContent: "center",
                            }}
                        >
                            <CircularProgress size={28} />
                        </Box>
                    ) : filteredWorkOrders.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: "center" }}>
                            <AssignmentRounded
                                sx={{ fontSize: 36, color: "#CBD2DF", mb: 1 }}
                            />

                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "#56627A",
                                }}
                            >
                                No work orders found
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 0.5,
                                    fontSize: 11,
                                    color: "#929CAF",
                                }}
                            >
                                Try changing your search or filters.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer sx={{ maxHeight: 430 }}>
                            <Table stickyHeader size="small" sx={{ minWidth: 900 }}>
                                <TableHead>
                                    <TableRow>
                                        {[
                                            "Work Order",
                                            "Customer",
                                            "Asset",
                                            "Technician",
                                            "Priority",
                                            "Status",
                                            "Created",
                                            "Action",
                                        ].map((heading) => (
                                            <TableCell
                                                key={heading}
                                                align={heading === "Action" ? "center" : "left"}
                                                sx={{
                                                    ...compactCell,
                                                    bgcolor: "#F8F9FC",
                                                    color: "#7C879D",
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                    py: 1,
                                                    borderBottom: "1px solid #EEF0F6",
                                                }}
                                            >
                                                {heading}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filteredWorkOrders.map((order) => (
                                        <TableRow
                                            key={order._id}
                                            hover
                                            sx={{
                                                "&:last-child td": { borderBottom: 0 },
                                                "&:hover": {
                                                    bgcolor: "#FAFBFF",
                                                },
                                            }}
                                        >
                                            {/* WORK ORDER */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                        color: "#3949AB",
                                                    }}
                                                >
                                                    {order.workOrderNumber}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        mt: 0.3,
                                                        fontSize: 11,
                                                        color: "#56627A",
                                                        maxWidth: 180,
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {order.title}
                                                </Typography>
                                            </TableCell>

                                            {/* CUSTOMER */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 11,
                                                    color: "#56627A",
                                                }}
                                            >
                                                {getCustomerName(order.customer)}
                                            </TableCell>

                                            {/* ASSET */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography
                                                    sx={{ fontSize: 11, color: "#56627A" }}
                                                >
                                                    {getAssetName(order.asset)}
                                                </Typography>

                                                {getAssetCode(order.asset) && (
                                                    <Typography
                                                        sx={{ fontSize: 10, color: "#929CAF" }}
                                                    >
                                                        {getAssetCode(order.asset)}
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            {/* TECHNICIAN */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 11,
                                                    color: "#56627A",
                                                }}
                                            >
                                                {getTechnicianName(order.assignedTechnician)}
                                            </TableCell>

                                            {/* PRIORITY */}
                                            <TableCell sx={compactCell}>
                                                <PriorityLabel priority={order.priority} />
                                            </TableCell>

                                            {/* STATUS */}
                                            <TableCell sx={compactCell}>
                                                <StatusChip status={order.status} />
                                            </TableCell>

                                            {/* CREATED DATE */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 10,
                                                    color: "#7C879D",
                                                }}
                                            >
                                                {formatDate(order.createdAt)}
                                            </TableCell>

                                            {/* ACTION */}
                                            <TableCell align="right">
                                                {(() => {
                                                    const canEdit = currentUser
                                                        ? canEditWorkOrder(currentUser.role, order.status)
                                                        : false;

                                                    const canDelete = currentUser
                                                        ? canDeleteWorkOrder(currentUser.role, order.status)
                                                        : false;

                                                    return (
                                                        <Stack
                                                            direction="row"
                                                            spacing={0.5}
                                                            sx={{
                                                                justifyContent: "flex-end",
                                                                alignItems: "center", flexWrap: "nowrap"
                                                            }}
                                                        >
                                                            {/* View */}
                                                            <IconButton
                                                                size="small"
                                                                color="primary"
                                                                onClick={() => handleViewWorkOrder(order._id)}
                                                                title="View work order details"
                                                            >
                                                                <VisibilityOutlined sx={{ fontSize: 18 }} />
                                                            </IconButton>

                                                            {/* Edit */}
                                                            <Tooltip
                                                                title={
                                                                    canEdit
                                                                        ? "Edit Work Order"
                                                                        : currentUser
                                                                            ? getEditDisabledReason(currentUser.role, order.status)
                                                                            : "Unable to determine user permissions"
                                                                }
                                                            >
                                                                <span>
                                                                    <IconButton
                                                                        size="small"
                                                                        disabled={!canEdit}
                                                                        onClick={() => handleEditWorkOrder(order._id)}
                                                                        sx={{
                                                                            color: "#64748b",
                                                                            "&:hover": {
                                                                                color: "#2563eb",
                                                                                backgroundColor: "#eff6ff",
                                                                            },
                                                                            "&.Mui-disabled": {
                                                                                color: "#cbd5e1",
                                                                            },
                                                                        }}
                                                                    >
                                                                        <EditOutlined fontSize="small" />
                                                                    </IconButton>
                                                                </span>
                                                            </Tooltip>

                                                            {/* Delete */}
                                                            <Tooltip
                                                                title={
                                                                    canDelete
                                                                        ? "Delete Work Order"
                                                                        : currentUser
                                                                            ? getDeleteDisabledReason(currentUser.role, order.status)
                                                                            : "Unable to determine user permissions"
                                                                }
                                                            >
                                                                <span>
                                                                    <IconButton
                                                                        size="small"
                                                                        disabled={!canDelete || Boolean(deletingWorkOrderId)}
                                                                        onClick={() => handleDelete(order)}
                                                                        sx={{
                                                                            color: "#dc2626",
                                                                            "&:hover": {
                                                                                backgroundColor: "#fef2f2",
                                                                            },
                                                                            "&.Mui-disabled": {
                                                                                color: "#cbd5e1",
                                                                            },
                                                                        }}
                                                                    >
                                                                        {deletingWorkOrderId === order._id ? (
                                                                            <CircularProgress size={16} />
                                                                        ) : (
                                                                            <DeleteOutlineRounded fontSize="small" />
                                                                        )}
                                                                    </IconButton>
                                                                </span>
                                                            </Tooltip>
                                                        </Stack>
                                                    );
                                                })()}
                                            </TableCell>

                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>
            </Box>

            <WorkOrderDetailsDrawer
                open={detailsDrawerOpen}
                workOrderId={selectedWorkOrderId}
                onClose={handleCloseDetailsDrawer}
            />

            <WorkOrderFormDialog
                open={formDialogOpen}
                workOrderId={selectedFormWorkOrderId}
                onClose={handleCloseFormDialog}
                onSuccess={handleFormSuccess}
            />
        </DashboardLayout>
    );
}

export default WorkOrders;
