import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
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
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    AddRounded,
    PeopleAltOutlined,
    PersonOutlineOutlined,
    PersonOffOutlined,
    SearchRounded,
    EditRounded,
    AssignmentIndOutlined,
    CheckCircleOutlineRounded,
    BlockRounded,
    VisibilityRounded,
    EngineeringRounded,
    RefreshRounded
} from "@mui/icons-material";
import { toast } from "react-toastify";

import userService, {
    type Technician,
    type TechnicianDetails,
    type TechnicianInput,
} from "../../services/userService";
import { useAppSelector } from "../../store/hooks";
import TechnicianDetailsDrawer from "../../components/technicians/TechnicianDetailsDrawer";
import TechnicianFormDrawer from "../../components/technicians/TechnicianFormDrawer";
import StatCard from "../../components/dashboard/StatCard";
import { showConfirmDialog } from "../../utils/confirmDialog";
import DashboardLayout from "../../layouts/DashboardLayout";

// TABLE CELL STYLE
const compactCell = {
    py: 0.8,
    px: 1.2,
    whiteSpace: "nowrap",
} as const;

type StatusFilter = "all" | "active" | "inactive";

const getInitials = (name?: string) =>
    (name || "T")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

const getAvailabilityStyle = (availability?: string) => {
    switch (availability) {
        case "available":
            return {
                label: "Available",
                color: "#059669",
                backgroundColor: "#ECFDF5",
            };
        case "busy":
            return {
                label: "Busy",
                color: "#D97706",
                backgroundColor: "#FFF7E6",
            };
        default:
            return {
                label: "Inactive",
                color: "#DC2626",
                backgroundColor: "#FEF2F2",
            };
    }
};

const getErrorMessage = (err: unknown, fallback: string) => {
    const error = err as {
        response?: { data?: { message?: string } };
        message?: string;
    };

    return error?.response?.data?.message || error?.message || fallback;
};

const Technicians = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const currentUser = useAppSelector((state) => state.auth.user);
    const isAdmin = currentUser?.role === "admin";

    const [technicians, setTechnicians] = useState<Technician[]>([]);
    const [allTechnicians, setAllTechnicians] = useState<Technician[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [sort, setSort] = useState("newest");

    const [selectedTechnician, setSelectedTechnician] =
        useState<TechnicianDetails | null>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [formOpen, setFormOpen] = useState(false);
    const [editingTechnician, setEditingTechnician] =
        useState<Technician | null>(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(
        null
    );
    const fetchInitialTechnicians = async () => {
        setLoading(true);
        setError("");

        try {
            const result = await userService.getTechnicians();
            setTechnicians(result);
        } catch (err) {
            const message = getErrorMessage(
                err,
                "Unable to load technicians."
            );
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchInitialTechnicians();
    }, []);

    const fetchAllTechnicians = useCallback(async () => {
        try {
            const result = await userService.getTechnicians();
            setAllTechnicians(result);
        } catch (err) {
            toast.error(
                getErrorMessage(err, "Unable to load technician summary.")
            );
        }
    }, []);



    useEffect(() => {
        void fetchAllTechnicians();
    }, [fetchAllTechnicians]);

    const stats = useMemo(() => {
        const total = allTechnicians.length;
        const active = allTechnicians.filter((item) => item.isActive).length;
        const inactive = total - active;
        const assigned = allTechnicians.filter(
            (item) => (item.workload?.activeWorkOrders ?? 0) > 0
        ).length;

        return { total, active, inactive, assigned };
    }, [allTechnicians]);

    const displayedTechnicians = technicians;

    const openCreateForm = () => {
        setEditingTechnician(null);
        setFormError("");
        setFormOpen(true);
    };

    const openEditForm = (technician: Technician) => {
        setEditingTechnician(technician);
        setFormError("");
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setEditingTechnician(null);
        setFormError("");
    };

    const handleTechnicianSubmit = async (data: TechnicianInput) => {
        if (!isAdmin || saving) return;

        setSaving(true);
        setFormError("");

        try {
            if (editingTechnician) {
                await userService.updateTechnician(
                    editingTechnician._id,
                    data
                );
                toast.success("Technician updated successfully.");
            } else {
                await userService.createTechnician(data);
                toast.success("Technician created successfully.");
            }

            setFormOpen(false);
            setEditingTechnician(null);

            await Promise.all([
                fetchInitialTechnicians(),
                fetchAllTechnicians(),
            ]);
        } catch (err) {
            const message = getErrorMessage(
                err,
                `Unable to ${editingTechnician ? "update" : "create"} technician.`
            );

            setFormError(message);
            toast.error(message);
        } finally {
            setSaving(false);
        }
    };

    const openDetails = async (technician: Technician) => {
        setDetailsOpen(true);
        setDetailsLoading(true);
        setSelectedTechnician(null);

        try {
            const result = await userService.getTechnicianById(
                technician._id
            );
            setSelectedTechnician(result);
        } catch (err) {
            const message = getErrorMessage(
                err,
                "Unable to load technician details."
            );
            toast.error(message);
            setDetailsOpen(false);
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleDetailsClose = () => {
        setDetailsOpen(false);
    };

    const handleStatusChange = (technician: Technician) => {
        if (!isAdmin || statusUpdatingId) return;

        const nextStatus = !technician.isActive;

        showConfirmDialog({
            title: nextStatus ? "Activate Technician?" : "Deactivate Technician?",
            message: nextStatus
                ? `Are you sure you want to activate ${technician.name}? They will be able to access the system again.`
                : `Are you sure you want to deactivate ${technician.name}? They will no longer be able to access the system.`,

            confirmText: nextStatus ? "Activate" : "Deactivate",
            confirmColor: nextStatus ? "#059669" : "#DC2626",

            onConfirm: async () => {
                try {
                    setStatusUpdatingId(technician._id);

                    await userService.updateTechnicianStatus(
                        technician._id,
                        nextStatus
                    );

                    toast.success(
                        `Technician ${nextStatus ? "activated" : "deactivated"} successfully.`
                    );

                    await Promise.all([
                        fetchInitialTechnicians(),
                        fetchAllTechnicians(),
                    ]);

                    if (selectedTechnician?._id === technician._id) {
                        const updated = await userService.getTechnicianById(
                            technician._id
                        );
                        setSelectedTechnician(updated);
                    }
                } catch (err) {
                    toast.error(
                        getErrorMessage(err, "Unable to update technician status.")
                    );
                    throw err;
                } finally {
                    setStatusUpdatingId(null);
                }
            },
        });
    };

    const filteredTechnicians = useMemo(() => {
        let result = [...technicians];

        // Search
        const searchValue = search.trim().toLowerCase();

        if (searchValue) {
            result = result.filter((technician) =>
                [
                    technician.name,
                    technician.email,
                    technician.employeeId,
                    technician.specialization,
                ].some((value) =>
                    value?.toLowerCase().includes(searchValue)
                )
            );
        }

        // Account status
        if (statusFilter === "active") {
            result = result.filter((technician) => technician.isActive);
        } else if (statusFilter === "inactive") {
            result = result.filter((technician) => !technician.isActive);
        }

        // Sorting
        if (sort === "newest") {
            result.sort(
                (a, b) =>
                    new Date(b.createdAt || 0).getTime() -
                    new Date(a.createdAt || 0).getTime()
            );
        } else if (sort === "oldest") {
            result.sort(
                (a, b) =>
                    new Date(a.createdAt || 0).getTime() -
                    new Date(b.createdAt || 0).getTime()
            );
        } else if (sort === "name") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        }

        return result;
    }, [technicians, search, statusFilter, sort]);

    const handleReset = () => {
        setSearch("");
        setStatusFilter("all");
        setSort("newest");
        void fetchInitialTechnicians();
    };
    return (
        <DashboardLayout>
            <Box sx={{ width: "100%", pb: 3 }}>
                {/* Page header */}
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
                        <EngineeringRounded sx={{ fontSize: 19, color: "#0B73DB" }} />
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
                            Technician Management                        </Typography>

                        <Typography sx={{ fontSize: 10, color: "#56627A", mt: 0.2 }}>
                            Manage your technicians, profiles and work assignments.
                        </Typography>

                        <Box
                            sx={{
                                display: { xs: "block", sm: "none" },
                                mt: isMobile ? 1 : 1.2,
                            }}
                        >
                            {isAdmin && (
                                <Button
                                    variant="contained"
                                    startIcon={<AddRounded />}
                                    onClick={openCreateForm}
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
                                    Add Technician
                                </Button>
                            )}

                        </Box>
                    </Box>
                    {isAdmin && (
                        <Button
                            variant="contained"
                            startIcon={<AddRounded />}
                            onClick={openCreateForm}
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
                            Add Technician
                        </Button>
                    )}
                </Box>

                {/* Summary cards */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                        <StatCard
                            title="Total Technicians"
                            value={stats.total}
                            subtitle="Registered technicians"
                            icon={<PeopleAltOutlined />}
                            iconColor="#2563EB"
                            iconBackground="#EFF6FF"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                        <StatCard
                            title="Active"
                            value={stats.active}
                            subtitle="Currently active"
                            icon={<PersonOutlineOutlined />}
                            iconColor="#059669"
                            iconBackground="#ECFDF5"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                        <StatCard
                            title="Inactive"
                            value={stats.inactive}
                            subtitle="Deactivated accounts"
                            icon={<PersonOffOutlined />}
                            iconColor="#DC2626"
                            iconBackground="#FEF2F2"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, sm: 6, md: 3 }}>
                        <StatCard
                            title="Assigned Technicians"
                            value={stats.assigned}
                            subtitle="With active work orders"
                            icon={<AssignmentIndOutlined />}
                            iconColor="#7C3AED"
                            iconBackground="#F3EFFF"
                        />
                    </Grid>
                </Grid>

                {/* Technician table */}
                <Paper
                    elevation={0}
                    sx={{
                        border: "1px solid #EEF0F6",
                        borderRadius: 2,
                        overflow: "hidden",
                        backgroundColor: "#fff",
                        boxShadow: "0 3px 12px rgba(31,45,85,0.035)",

                    }}
                >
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
                                Technicians
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "#94A3B8",
                                    mt: 0.3,
                                }}
                            >
                                View technician profiles and workload information.
                            </Typography>

                        </Box>
                        <Chip
                            label={`${displayedTechnicians?.length} Technicians`}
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
                            placeholder="Search technicians..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchRounded
                                                sx={{
                                                    fontSize: 18,
                                                    color: "#94A3B8",
                                                }}
                                            />
                                        </InputAdornment>
                                    ),
                                },
                            }}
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
                        />

                        <FormControl size="small" sx={{ minWidth: 125 }}>
                            <InputLabel>Account status</InputLabel>
                            <Select
                                label="Account status"
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(
                                        event.target.value as StatusFilter
                                    )
                                }
                                sx={{ fontSize: 12, borderRadius: 1.5 }}                         // }}
                            >
                                <MenuItem value="all">All statuses</MenuItem>
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="inactive">Inactive</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 115 }}>
                            <InputLabel>Sort by</InputLabel>
                            <Select
                                label="Sort by"
                                value={sort}
                                onChange={(event) => setSort(event.target.value)}
                                sx={{ fontSize: 12, borderRadius: 1.5 }}
                            >
                                <MenuItem value="newest">Newest</MenuItem>
                                <MenuItem value="oldest">Oldest</MenuItem>
                                <MenuItem value="name">Name</MenuItem>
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


                    <Divider sx={{ borderColor: "#EEF2F6" }} />

                    {error && (
                        <Alert severity="error" sx={{ m: 2, fontSize: 12 }}>
                            {error}
                        </Alert>
                    )}

                    {loading ? (
                        <Box
                            sx={{
                                py: 7,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <CircularProgress size={25} />
                        </Box>
                    ) : displayedTechnicians.length === 0 ? (
                        <Box sx={{ py: 7, textAlign: "center", px: 2 }}>
                            <EngineeringRounded
                                sx={{
                                    fontSize: 38,
                                    color: "#CBD5E1",
                                    mb: 1,
                                }}
                            />
                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: "#475569",
                                }}
                            >
                                No technicians found
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "#94A3B8",
                                    mt: 0.5,
                                }}
                            >
                                Try changing your search or filter.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer sx={{ overflowX: "auto", maxHeight: 430 }}>
                            <Table stickyHeader size="small" sx={{ minWidth: 1000 }}>
                                <TableHead>
                                    <TableRow sx={{ backgroundColor: "#F8FAFC" }}>
                                        {[
                                            "TECHNICIAN",
                                            "EMPLOYEE ID",
                                            "SPECIALIZATION",
                                            "WORKLOAD",
                                            "AVAILABILITY",
                                            "ACCOUNT",
                                            "ACTIONS",
                                        ].map((heading) => (
                                            <TableCell
                                                key={heading}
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
                                    {filteredTechnicians.map((technician) => {
                                        const availabilityStyle =
                                            getAvailabilityStyle(
                                                technician.availability
                                            );

                                        return (
                                            <TableRow
                                                key={technician._id}
                                                hover
                                                sx={{
                                                    "& td": {
                                                        borderColor: "#EEF2F6",
                                                        py: 1.1,
                                                    },
                                                }}
                                            >
                                                <TableCell >
                                                    <Stack
                                                        direction="row"
                                                        sx={{ alignItems: "center" }}
                                                        spacing={1.2}
                                                    >
                                                        <Avatar
                                                            sx={{
                                                                width: 34,
                                                                height: 34,
                                                                backgroundColor: "#EAF2FF",
                                                                color: "#2563EB",
                                                                fontSize: 12,
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {getInitials(technician.name)}
                                                        </Avatar>

                                                        <Box sx={{ minWidth: 0 }}>
                                                            <Typography
                                                                sx={{
                                                                    fontSize: 11,
                                                                    fontWeight: 600,
                                                                    color: "#243B53",
                                                                }}
                                                            >
                                                                {technician.name}
                                                            </Typography>
                                                            <Typography
                                                                sx={{
                                                                    fontSize: 10,
                                                                    color: "#94A3B8",
                                                                    wordBreak: "break-word",
                                                                }}
                                                            >
                                                                {technician.email}
                                                            </Typography>
                                                        </Box>
                                                    </Stack>
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 11,
                                                            color: "#475569",
                                                        }}
                                                    >
                                                        {technician.employeeId || "—"}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 11,
                                                            color: "#475569",
                                                        }}
                                                    >
                                                        {technician.specialization || "General"}
                                                    </Typography>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 10,
                                                            color: "#94A3B8",
                                                            mt: 0.3,
                                                        }}
                                                    >
                                                        {technician.experienceYears ?? 0} years experience
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 11,
                                                            fontWeight: 700,
                                                            color: "#334155",
                                                        }}
                                                    >
                                                        {technician.workload?.activeWorkOrders ?? 0} active
                                                    </Typography>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 10,
                                                            color: "#94A3B8",
                                                        }}
                                                    >
                                                        {technician.workload?.completedWorkOrders ?? 0} completed
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        label={availabilityStyle.label}
                                                        sx={{
                                                            height: 23,
                                                            fontSize: 10,
                                                            fontWeight: 600,
                                                            color: availabilityStyle.color,
                                                            backgroundColor: availabilityStyle.backgroundColor,
                                                        }}
                                                    />
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        label={technician.isActive ? "Active" : "Inactive"}
                                                        sx={{
                                                            height: 22,
                                                            fontSize: 10,
                                                            color: technician.isActive
                                                                ? "#059669"
                                                                : "#DC2626",
                                                            backgroundColor: technician.isActive
                                                                ? "#ECFDF5"
                                                                : "#FEF2F2",
                                                        }}
                                                    />
                                                </TableCell>

                                                <TableCell>
                                                    <Stack direction="row" spacing={0.4}>
                                                        <IconButton
                                                            size="small"
                                                            title="View details"
                                                            onClick={() =>
                                                                void openDetails(technician)
                                                            }
                                                            sx={{ color: "#64748B" }}
                                                        >
                                                            <VisibilityRounded
                                                                sx={{ fontSize: 17 }}
                                                            />
                                                        </IconButton>

                                                        {isAdmin && (
                                                            <>
                                                                <IconButton
                                                                    size="small"
                                                                    title="Edit technician"
                                                                    onClick={() =>
                                                                        openEditForm(technician)
                                                                    }
                                                                    sx={{ color: "#2563EB" }}
                                                                >
                                                                    <EditRounded
                                                                        sx={{ fontSize: 17 }}
                                                                    />
                                                                </IconButton>

                                                                <IconButton
                                                                    size="small"
                                                                    title={
                                                                        technician.isActive
                                                                            ? "Deactivate technician"
                                                                            : "Activate technician"
                                                                    }
                                                                    disabled={statusUpdatingId === technician._id}
                                                                    onClick={() => handleStatusChange(technician)}
                                                                    sx={{
                                                                        color: technician.isActive ? "#DC2626" : "#059669",
                                                                    }}
                                                                >
                                                                    {statusUpdatingId === technician._id ? (
                                                                        <CircularProgress size={15} />
                                                                    ) : technician.isActive ? (
                                                                        <BlockRounded sx={{ fontSize: 17 }} />
                                                                    ) : (
                                                                        <CheckCircleOutlineRounded sx={{ fontSize: 17 }} />
                                                                    )}
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {!loading && (
                        <Box
                            sx={{
                                px: 2,
                                py: 1.3,
                                borderTop: "1px solid #EEF2F6",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography sx={{ fontSize: 10, color: "#94A3B8" }}>
                                Showing {displayedTechnicians.length} technician
                                {displayedTechnicians.length === 1 ? "" : "s"}
                            </Typography>
                        </Box>
                    )}
                </Paper>

                {/* Create/edit drawer */}
                <TechnicianFormDrawer
                    open={formOpen}
                    technician={editingTechnician}
                    saving={saving}
                    error={formError}
                    onClose={closeForm}
                    onSubmit={handleTechnicianSubmit}
                />

                {/* Details drawer */}
                <TechnicianDetailsDrawer
                    open={detailsOpen}
                    loading={detailsLoading}
                    technician={selectedTechnician}
                    isAdmin={isAdmin}
                    onClose={handleDetailsClose}
                    onEdit={(technician) => {
                        setDetailsOpen(false);
                        openEditForm(technician);
                    }}
                />
            </Box>
        </DashboardLayout>
    );
};

export default Technicians;