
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
    Menu,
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
    AddOutlined,
    AutorenewRounded,
    CheckCircleOutlineRounded,
    DeleteOutlineRounded,
    EditOutlined,
    Inventory2Outlined,
    RefreshRounded,
    SearchRounded,
    VisibilityOutlined,
    WarningAmberRounded,
} from "@mui/icons-material";

import { useMediaQuery, useTheme } from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/dashboard/StatCard";
import AssetStatusChip from "../../components/common/AssetStatusChip";
import AssetDetailsDrawer from "../../components/assets/AssetDetailsDrawer";
import AssetFormDrawer from "../../components/assets/AssetFormDrawer";

import assetService from "../../services/assetService";
import type { Asset, AssetStatus } from "../../services/assetService";
import customerService from "../../services/customerService";
import type { Customer } from "../../services/customerService";

import { showConfirmDialog } from "../../utils/confirmDialog";
import "react-confirm-alert/src/react-confirm-alert.css";
import { toast } from "react-toastify";
import type { MouseEvent } from "react";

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
function getCustomerName(customer: Asset["customer"]): string {
    if (typeof customer === "string") return customer || "—";

    return customer?.companyName || customer?.customerName || "—";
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

const assetStatusOptions: { value: AssetStatus; label: string }[] = [
    { value: "active", label: "Active" },
    { value: "under_maintenance", label: "Under Maintenance" },
    { value: "inactive", label: "Inactive" },
    { value: "retired", label: "Retired" },
];

function Assets() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    const [assets, setAssets] = useState<Asset[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [customerFilter, setCustomerFilter] = useState("all");

    const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
    const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

    const [formDrawerOpen, setFormDrawerOpen] = useState(false);
    const [selectedFormAssetId, setSelectedFormAssetId] = useState<string | null>(
        null
    );

    const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);
    const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

    const [statusMenuAnchorEl, setStatusMenuAnchorEl] =
        useState<HTMLElement | null>(null);

    const [selectedStatusAsset, setSelectedStatusAsset] =
        useState<Asset | null>(null);

    const canManageAssets =
        currentUser?.role === "admin" || currentUser?.role === "manager";

    const canDeleteAssets = currentUser?.role === "admin";
    const isTechnician = currentUser?.role === "technician";

    // FETCH ASSETS AND CUSTOMERS
    const fetchAssets = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const assetResponse = await assetService.getAssets();
            setAssets(assetResponse);

            if (canManageAssets) {
                const customerResponse = await customerService.getCustomers();
                setCustomers(customerResponse);
            } else {
                setCustomers([]);
            }
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [canManageAssets]);

    useEffect(() => {
        void fetchAssets();
    }, [fetchAssets]);

    // DRAWER HANDLERS
    const handleViewAsset = (id: string) => {
        setSelectedAssetId(id);
        setDetailsDrawerOpen(true);
    };

    const handleCloseDetailsDrawer = () => {
        setDetailsDrawerOpen(false);
        setSelectedAssetId(null);
    };

    const handleCreateAsset = () => {
        setSelectedFormAssetId(null);
        setFormDrawerOpen(true);
    };

    const handleEditAsset = (id: string) => {
        setSelectedFormAssetId(id);
        setFormDrawerOpen(true);
    };

    const handleCloseFormDrawer = () => {
        setFormDrawerOpen(false);
        setSelectedFormAssetId(null);
    };

    const handleFormSuccess = (message: string) => {
        void fetchAssets();
        toast.success(message);
    };

    // SUMMARY STATISTICS
    const summary = useMemo(
        () => ({
            total: assets.length,
            active: assets.filter((item) => item.status === "active").length,
            maintenance: assets.filter(
                (item) => item.status === "under_maintenance"
            ).length,
            inactive: assets.filter(
                (item) => item.status === "inactive" || item.status === "retired"
            ).length,
        }),
        [assets]
    );

    // SEARCH AND FILTER
    const filteredAssets = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return assets.filter((asset) => {
            const matchesSearch =
                !searchValue ||
                asset.assetName.toLowerCase().includes(searchValue) ||
                asset.assetCode.toLowerCase().includes(searchValue) ||
                (asset.serialNumber || "").toLowerCase().includes(searchValue) ||
                asset.category.toLowerCase().includes(searchValue) ||
                getCustomerName(asset.customer).toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" || asset.status === statusFilter;

            const matchesCustomer =
                customerFilter === "all" ||
                (typeof asset.customer === "string"
                    ? asset.customer === customerFilter
                    : asset.customer?._id === customerFilter);

            return matchesSearch && matchesStatus && matchesCustomer;
        });
    }, [assets, search, statusFilter, customerFilter]);

    // DELETE ASSET
    const handleDelete = (asset: Asset) => {
        showConfirmDialog({
            title: "Delete Asset?",
            message: `Are you sure you want to delete ${asset.assetName} (${asset.assetCode})? This action cannot be undone.`,
            confirmText: "Yes, Delete",
            confirmColor: "#dc2626",
            onConfirm: async () => {
                if (deletingAssetId) return;

                try {
                    setError("");
                    setDeletingAssetId(asset._id);

                    await assetService.deleteAsset(asset._id);

                    setAssets((previous) =>
                        previous.filter((item) => item._id !== asset._id)
                    );

                    toast.success("Asset deleted successfully.");
                } catch (err) {
                    const message = getErrorMessage(err);
                    setError(message);
                    toast.error(message);
                    throw err;
                } finally {
                    setDeletingAssetId(null);
                }
            },
        });
    };

    // ACTIVATE / DEACTIVATE ASSET
    // OPEN STATUS MENU
    const handleOpenStatusMenu = (
        event: MouseEvent<HTMLElement>,
        asset: Asset
    ) => {
        if (!canManageAssets || asset.status === "retired") return;
        setStatusMenuAnchorEl(event.currentTarget);
        setSelectedStatusAsset(asset);
    };

    // CLOSE STATUS MENU
    const handleCloseStatusMenu = () => {
        setStatusMenuAnchorEl(null);
        setSelectedStatusAsset(null);
    };

    // UPDATE ASSET STATUS
    const handleSelectStatus = (nextStatus: AssetStatus) => {
        const asset = selectedStatusAsset;

        if (!asset || asset.status === "retired") {
            handleCloseStatusMenu();
            return;
        }

        if (!asset || asset.status === nextStatus) return;

        const nextStatusLabel =
            assetStatusOptions.find((option) => option.value === nextStatus)?.label ||
            nextStatus;

        const currentStatusLabel =
            assetStatusOptions.find((option) => option.value === asset.status)?.label ||
            asset.status;

        showConfirmDialog({
            title: "Change Asset Status?",
            message: `Are you sure you want to change ${asset.assetName} from ${currentStatusLabel} to ${nextStatusLabel}?`,
            confirmText: "Update Status",
            confirmColor: nextStatus === "active" ? "#059669" : "#3949AB",

            onConfirm: async () => {
                if (updatingStatusId) return;

                try {
                    setError("");
                    setUpdatingStatusId(asset._id);

                    const updatedAsset = await assetService.updateAssetStatus(
                        asset._id,
                        nextStatus
                    );

                    setAssets((previous) =>
                        previous.map((item) =>
                            item._id === asset._id
                                ? { ...item, ...updatedAsset }
                                : item
                        )
                    );

                    toast.success(
                        `${asset.assetName} status updated to ${nextStatusLabel}.`
                    );
                } catch (err) {
                    const message = getErrorMessage(err);
                    setError(message);
                    toast.error(message);
                    throw err;
                } finally {
                    setUpdatingStatusId(null);
                }
            },
        });
    };

    // RESET FILTERS
    const handleReset = () => {
        setSearch("");
        setStatusFilter("all");
        setCustomerFilter("all");
        void fetchAssets();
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
                        <Inventory2Outlined sx={{ fontSize: 19, color: "#0B73DB" }} />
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
                            Manage and track your operational assets
                        </Typography>

                        <Typography sx={{ fontSize: 10, color: "#56627A", mt: 0.2 }}>
                            {isTechnician
                                ? "Technician Workspace · View your assigned assets"
                                : currentUser?.role === "manager"
                                    ? "Manager Workspace · Manage operational assets"
                                    : "Admin Workspace · Manage registered assets"}
                        </Typography>

                        <Box
                            sx={{
                                display: { xs: "block", sm: "none" },
                                mt: isMobile ? 1 : 1.2,
                            }}
                        >
                            {canManageAssets && (
                                <Button
                                    variant="contained"
                                    startIcon={<AddOutlined />}
                                    onClick={handleCreateAsset}
                                    sx={{
                                        minHeight: 36,
                                        px: 1.8,
                                        fontSize: 11,
                                        fontWeight: 600,
                                        textTransform: "none",
                                        borderRadius: 1.5,
                                        whiteSpace: "nowrap",
                                        bgcolor: "#3949AB",
                                        "&:hover": { bgcolor: "#303F9F" },
                                    }}
                                >
                                    Create Asset
                                </Button>
                            )}
                        </Box>
                    </Box>

                    {canManageAssets && (
                        <Button
                            variant="contained"
                            startIcon={<AddOutlined />}
                            onClick={handleCreateAsset}
                            sx={{
                                minHeight: 36,
                                px: 1.8,
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "none",
                                borderRadius: 1.5,
                                whiteSpace: "nowrap",
                                bgcolor: "#3949AB",
                                "&:hover": { bgcolor: "#303F9F" },
                            }}
                        >
                            Create Asset
                        </Button>
                    )}
                </Box>

                {/* STATISTICS */}
                <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Total Assets"
                            value={summary.total}
                            subtitle="All registered assets"
                            icon={<Inventory2Outlined />}
                            iconColor="#E99A27"
                            iconBackground="#FFF4E3"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Active"
                            value={summary.active}
                            subtitle="Currently operational"
                            icon={<CheckCircleOutlineRounded />}
                            iconColor="#20B486"
                            iconBackground="#E5F8F1"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Under Maintenance"
                            value={summary.maintenance}
                            subtitle="Currently being serviced"
                            icon={<AutorenewRounded />}
                            iconColor="#B45309"
                            iconBackground="#FFF7ED"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Inactive / Retired"
                            value={summary.inactive}
                            subtitle="Not currently operational"
                            icon={<WarningAmberRounded />}
                            iconColor="#DC2626"
                            iconBackground="#FEF2F2"
                        />
                    </Grid>
                </Grid>

                {/* ASSETS TABLE CARD */}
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
                                {isTechnician ? "Assigned Assets" : "All Assets"}
                            </Typography>

                            <Typography sx={{ mt: 0.3, fontSize: 11, color: "#929CAF" }}>
                                {isTechnician
                                    ? "View assets linked to your assigned work orders"
                                    : "View and manage registered operational assets"}
                            </Typography>
                        </Box>

                        <Chip
                            label={`${filteredAssets.length} Assets`}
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
                            placeholder="Search assets..."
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
                                            <SearchRounded sx={{ fontSize: 18, color: "#929CAF" }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <FormControl
                            size="small"
                            sx={{
                                minWidth: { xs: 0, sm: 145 },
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
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="under_maintenance">Under Maintenance</MenuItem>
                                <MenuItem value="inactive">Inactive</MenuItem>
                                <MenuItem value="retired">Retired</MenuItem>
                            </Select>
                        </FormControl>

                        {canManageAssets && (
                            <FormControl
                                size="small"
                                sx={{
                                    minWidth: { xs: 0, sm: 150 },
                                    flex: { xs: 1, sm: "initial" },
                                    "& .MuiOutlinedInput-root": {
                                        minHeight: 38,
                                        borderRadius: 1.5,
                                        bgcolor: "#FAFBFD",
                                    },
                                }}
                            >
                                <Select
                                    value={customerFilter}
                                    onChange={(event) => setCustomerFilter(event.target.value)}
                                    sx={{ fontSize: 12 }}
                                >
                                    <MenuItem value="all">All Customers</MenuItem>
                                    {customers.map((customer) => (
                                        <MenuItem key={customer._id} value={customer._id}>
                                            {customer.companyName || customer.customerName}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )} 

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
                        <Alert severity="error" sx={{ mx: 2, mt: 1.5, fontSize: 12 }}>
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
                    ) : filteredAssets.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: "center" }}>
                            <Inventory2Outlined
                                sx={{ fontSize: 36, color: "#CBD2DF", mb: 1 }}
                            />

                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "#56627A",
                                }}
                            >
                                No assets found
                            </Typography>

                            <Typography sx={{ mt: 0.5, fontSize: 11, color: "#929CAF" }}>
                                Try changing your search or filters.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer sx={{ maxHeight: 430 }}>
                            <Table stickyHeader size="small" sx={{ minWidth: 1000 }}>
                                <TableHead>
                                    <TableRow>
                                        {[
                                            "Asset",
                                            "Customer",
                                            "Category",
                                            "Manufacturer / Model",
                                            "Location",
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
                                    {filteredAssets.map((asset) => (
                                        <TableRow
                                            key={asset._id}
                                            hover
                                            sx={{
                                                "&:last-child td": { borderBottom: 0 },
                                                "&:hover": { bgcolor: "#FAFBFF" },
                                            }}
                                        >
                                            {/* ASSET */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                        color: "#3949AB",
                                                    }}
                                                >
                                                    {asset.assetName}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        mt: 0.3,
                                                        fontSize: 10,
                                                        color: "#929CAF",
                                                    }}
                                                >
                                                    {asset.assetCode}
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
                                                {getCustomerName(asset.customer)}
                                            </TableCell>

                                            {/* CATEGORY */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 11,
                                                    color: "#56627A",
                                                }}
                                            >
                                                {asset.category}
                                            </TableCell>

                                            {/* MANUFACTURER / MODEL */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography sx={{ fontSize: 11, color: "#56627A" }}>
                                                    {asset.manufacturer || "—"}
                                                </Typography>
                                                <Typography sx={{ fontSize: 10, color: "#929CAF" }}>
                                                    {asset.model || "—"}
                                                </Typography>
                                            </TableCell>

                                            {/* LOCATION */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 11,
                                                    color: "#56627A",
                                                }}
                                            >
                                                {asset.location || "—"}
                                            </TableCell>

                                            {/* STATUS */}
                                            <TableCell sx={compactCell}>
                                                <AssetStatusChip status={asset.status} />
                                            </TableCell>

                                            {/* CREATED DATE */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 10,
                                                    color: "#7C879D",
                                                }}
                                            >
                                                {formatDate(asset.createdAt)}
                                            </TableCell>

                                            {/* ACTIONS */}
                                            <TableCell align="right" sx={compactCell}>
                                                <Stack
                                                    direction="row"
                                                    spacing={0.5}
                                                    sx={{
                                                        justifyContent: "flex-end",
                                                        alignItems: "center",
                                                        flexWrap: "nowrap",
                                                    }}
                                                >
                                                    {/* VIEW */}
                                                    <Tooltip title="View asset details" arrow>
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => handleViewAsset(asset._id)}
                                                        >
                                                            <VisibilityOutlined sx={{ fontSize: 18 }} />
                                                        </IconButton>
                                                    </Tooltip>

                                                    {/* EDIT */}
                                                    <Tooltip
                                                        title={
                                                            !canManageAssets
                                                                ? "You do not have permission to edit assets"
                                                                : asset.status === "retired"
                                                                    ? "Retired assets cannot be edited"
                                                                    : "Edit Asset"
                                                        }
                                                        arrow
                                                    >
                                                        <span>
                                                            <IconButton
                                                                size="small"
                                                                disabled={
                                                                    !canManageAssets || asset.status === "retired"
                                                                }
                                                                onClick={() => handleEditAsset(asset._id)}
                                                                sx={{
                                                                    color: "#64748b",
                                                                    "&:hover": {
                                                                        color: "#2563eb",
                                                                        bgcolor: "#eff6ff",
                                                                    },
                                                                    "&.Mui-disabled": { color: "#cbd5e1" },
                                                                }}
                                                            >
                                                                <EditOutlined fontSize="small" />
                                                            </IconButton>
                                                        </span>
                                                    </Tooltip>

                                                    {/* ACTIVATE / DEACTIVATE */}
                                                    {/* CHANGE STATUS */}
                                                    <Tooltip
                                                        title={
                                                            !canManageAssets
                                                                ? "You do not have permission to update asset status"
                                                                : asset.status === "retired"
                                                                    ? "Retired assets cannot be reactivated"
                                                                    : "Change Asset Status"
                                                        }
                                                        arrow
                                                    >
                                                        <span>
                                                            <IconButton
                                                                size="small"
                                                                disabled={
                                                                    !canManageAssets ||
                                                                    asset.status === "retired" ||
                                                                    Boolean(updatingStatusId)
                                                                }
                                                                onClick={(event) => handleOpenStatusMenu(event, asset)}
                                                                sx={{
                                                                    color: "#4F46E5",
                                                                    "&:hover": {
                                                                        bgcolor: "#EEF2FF",
                                                                    },
                                                                    "&.Mui-disabled": {
                                                                        color: "#cbd5e1",
                                                                    },
                                                                }}
                                                            >
                                                                {updatingStatusId === asset._id ? (
                                                                    <CircularProgress size={16} />
                                                                ) : (
                                                                    <AutorenewRounded fontSize="small" />
                                                                )}
                                                            </IconButton>
                                                        </span>
                                                    </Tooltip>

                                                    {/* DELETE */}
                                                    <Tooltip
                                                        title={
                                                            canDeleteAssets
                                                                ? "Delete Asset"
                                                                : "Only administrators can delete assets"
                                                        }
                                                        arrow
                                                    >
                                                        <span>
                                                            <IconButton
                                                                size="small"
                                                                disabled={
                                                                    !canDeleteAssets ||
                                                                    Boolean(deletingAssetId)
                                                                }
                                                                onClick={() => handleDelete(asset)}
                                                                sx={{
                                                                    color: "#dc2626",
                                                                    "&:hover": { bgcolor: "#fef2f2" },
                                                                    "&.Mui-disabled": { color: "#cbd5e1" },
                                                                }}
                                                            >
                                                                {deletingAssetId === asset._id ? (
                                                                    <CircularProgress size={16} />
                                                                ) : (
                                                                    <DeleteOutlineRounded fontSize="small" />
                                                                )}
                                                            </IconButton>
                                                        </span>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>
            </Box>
            {/* ASSET STATUS MENU */}
            <Menu
                anchorEl={statusMenuAnchorEl}
                open={Boolean(statusMenuAnchorEl)}
                onClose={handleCloseStatusMenu}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: 190,
                            mt: 0.5,
                            border: "1px solid #EEF0F6",
                            borderRadius: 2,
                            boxShadow: "0 8px 24px rgba(31,45,85,0.12)",
                        },
                    },
                }}
            >
                <Box sx={{ px: 1.5, py: 1 }}>
                    <Typography
                        sx={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#929CAF",
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                        }}
                    >
                        Select Asset Status
                    </Typography>
                </Box>

                {assetStatusOptions.map((option) => (
                    <MenuItem
                        key={option.value}
                        selected={selectedStatusAsset?.status === option.value}
                        onClick={() => handleSelectStatus(option.value)}
                        sx={{
                            minHeight: 36,
                            px: 1.5,
                            fontSize: 12,
                            color: "#39445C",
                            "&.Mui-selected": {
                                bgcolor: "#EEF2FF",
                                color: "#3949AB",
                                fontWeight: 700,
                            },
                            "&.Mui-selected:hover": {
                                bgcolor: "#E4E9FF",
                            },
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                width: "100%",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            {option.label}

                            {selectedStatusAsset?.status === option.value && (
                                <CheckCircleOutlineRounded
                                    sx={{ fontSize: 15, color: "#4F46E5" }}
                                />
                            )}
                        </Box>
                    </MenuItem>
                ))}
            </Menu>
            {/* DETAILS DRAWER */}
            <AssetDetailsDrawer
                open={detailsDrawerOpen}
                assetId={selectedAssetId}
                onClose={handleCloseDetailsDrawer}
            />

            {/* CREATE / EDIT DRAWER */}
            <AssetFormDrawer
                open={formDrawerOpen}
                assetId={selectedFormAssetId}
                onClose={handleCloseFormDrawer}
                onSuccess={handleFormSuccess}
            />
        </DashboardLayout>
    );
}

export default Assets;
