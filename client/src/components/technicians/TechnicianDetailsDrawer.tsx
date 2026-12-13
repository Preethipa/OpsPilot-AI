import {
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Divider,
    Drawer,
    Grid,
    IconButton,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

import {
    CloseRounded,
    EngineeringRounded,
    WorkOutlineRounded,
} from "@mui/icons-material";

import type {
    TechnicianDetails,
    TechnicianWorkOrder,
} from "../../services/userService";
import StatusChip from "../common/StatusChip";
import PriorityLabel from "../common/PriorityLabel";

interface TechnicianDetailsDrawerProps {
    open: boolean;
    loading: boolean;
    technician: TechnicianDetails | null;
    onClose: () => void;
    onEdit?: (technician: TechnicianDetails) => void;
    isAdmin?: boolean;
}

const formatDate = (date?: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getInitials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

const getAvailabilityStyle = (availability?: string) => {
    switch (availability) {
        case "available":
            return {
                color: "#059669",
                backgroundColor: "#ECFDF5",
            };
        case "busy":
            return {
                color: "#B45309",
                backgroundColor: "#FFF7ED",
            };
        default:
            return {
                color: "#64748B",
                backgroundColor: "#F1F5F9",
            };
    }
};

const InfoItem = ({
    label,
    value,
}: {
    label: string;
    value: string | number;
}) => (
    <Box>
        <Typography
            sx={{
                fontSize: 10,
                color: "#94A3B8",
                mb: 0.4,
            }}
        >
            {label}
        </Typography>

        <Typography
            sx={{
                fontSize: 11,
                color: "#334155",

                wordBreak: "break-word",
            }}
        >
            {value || "—"}
        </Typography>
    </Box>
);


const WorkOrderItem = ({
    workOrder,
}: {
    workOrder: TechnicianWorkOrder;
}) => {

    return (
        <Box
            sx={{
                p: 1.5,
                border: "1px solid #EEF2F6",
                borderRadius: 1.5,
                backgroundColor: "#fff",
            }}
        >
            <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" }
                }}
                spacing={1}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#2563EB",
                        }}
                    >
                        {workOrder.workOrderNumber || "Work Order"}
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#334155",
                            mt: 0.3,
                        }}
                    >
                        {workOrder.title || "Untitled work order"}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <StatusChip status={workOrder.status as any} />
                    <PriorityLabel priority={workOrder.priority as any} />
                </Stack>
            </Stack>

            <Divider sx={{ my: 1, borderColor: "#EEF2F6" }} />

            <Grid container spacing={1.5}>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <InfoItem
                        label="Customer"
                        value={workOrder.customer?.customerName || "—"}
                    />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <InfoItem
                        label="Service"
                        value={workOrder.serviceType?.replace(/_/g, " ")}
                    />
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <InfoItem
                        label="Scheduled"
                        value={formatDate(workOrder.scheduledDate)}
                    />
                </Grid>
            </Grid>
        </Box>
    );
};


const TechnicianDetailsDrawer = ({
    open,
    loading,
    technician,
    onClose,
}: TechnicianDetailsDrawerProps) => {
    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: {
                        width: { xs: "100%", sm: 520 },
                        maxWidth: "100%",
                        backgroundColor: "#F8FAFC",
                        display: "flex",
                        flexDirection: "column",
                    },
                },
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    px: 2.5,
                    py: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1.5,
                    backgroundColor: "#fff",
                    borderBottom: "1px solid #E8EDF3",
                    flexShrink: 0,
                }}
            >
                {/* Title */}
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        sx={{
                            fontSize: 15,
                            fontWeight: 700,
                            color: "#172B4D",
                        }}
                    >
                        Technician Details
                    </Typography>

                    <Typography sx={{ fontSize: 10, color: "#94A3B8", mt: 0.3 }}>
                        Profile, workload and assignments
                    </Typography>
                </Box>

                {/* Status chips + Close */}
                <Stack
                    direction="row"

                    spacing={1}
                    sx={{ flexShrink: 0, alignItems: "center" }}
                >
                    <Stack direction="row" spacing={0.7}>
                        <Chip
                            size="small"
                            label={technician?.isActive ? "Active" : "Inactive"}
                            sx={{
                                height: 21,
                                fontSize: 9,
                                fontWeight: 600,
                                color: technician?.isActive ? "#059669" : "#DC2626",
                                backgroundColor: technician?.isActive ? "#ECFDF5" : "#FEF2F2",
                            }}
                        />

                        <Chip
                            size="small"
                            label={technician?.availability || "—"}
                            sx={{
                                height: 21,
                                fontSize: 9,
                                fontWeight: 600,
                                textTransform: "capitalize",
                                ...getAvailabilityStyle(technician?.availability),
                            }}
                        />
                    </Stack>

                    <IconButton size="small" onClick={onClose}>
                        <CloseRounded fontSize="small" />
                    </IconButton>
                </Stack>
            </Box>

            {/* Content */}
            {loading ? (
                <Box
                    sx={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <CircularProgress size={26} />
                </Box>
            ) : !technician ? (
                <Box
                    sx={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: 1,
                    }}
                >
                    <EngineeringRounded sx={{ fontSize: 36, color: "#CBD5E1" }} />

                    <Typography sx={{ fontSize: 12, color: "#94A3B8" }}>
                        Technician details not available.
                    </Typography>
                </Box>
            ) : (
                <Box
                    sx={{
                        p: 1,
                        flex: 1,
                        overflowY: "auto",
                        "&::-webkit-scrollbar": {
                            width: 5,
                        },
                        "&::-webkit-scrollbar-thumb": {
                            backgroundColor: "#CBD5E1",
                            borderRadius: 5,
                        },
                    }}
                >
                    {/* Profile */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            border: "1px solid #E8EDF3",
                            borderRadius: 2,
                        }}
                    >
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1}
                            sx={{
                                alignItems: { xs: "flex-start", sm: "center" },
                                justifyContent: "space-between"
                            }}
                        >
                            {/* Technician Profile */}
                            <Stack
                                direction="row"
                                spacing={1.5}

                                sx={{ minWidth: 0, flex: 1, width: { xs: "100%", sm: "auto" }, alignItems: "center" }}
                            >
                                <Avatar
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        flexShrink: 0,
                                        backgroundColor: "#EAF2FF",
                                        color: "#2563EB",
                                        fontSize: 15,
                                        fontWeight: 700,
                                    }}
                                >
                                    {getInitials(technician.name)}
                                </Avatar>

                                <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                        sx={{
                                            fontSize: 15,
                                            fontWeight: 700,
                                            color: "#243B53",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {technician.name}
                                    </Typography>

                                    <Typography
                                        sx={{
                                            fontSize: 11,
                                            color: "#8492A6",
                                            wordBreak: "break-word",
                                        }}
                                    >
                                        {technician.email}
                                    </Typography>
                                </Box>
                            </Stack>

                            {/* Workload Metrics */}
                            <Stack
                                direction="row"
                                spacing={0.7}
                                useFlexGap

                                sx={{
                                    flexWrap: "wrap",
                                    width: { xs: "100%", sm: "auto" },
                                    flexShrink: 0,
                                    justifyContent: { xs: "flex-start", sm: "flex-end" }
                                }}
                            >
                                <Chip
                                    size="small"
                                    label={`Active: ${technician.workload?.activeWorkOrders ?? 0}`}
                                    sx={{
                                        height: 24,
                                        fontSize: 10,
                                        fontWeight: 600,
                                        color: "#054196",
                                        backgroundColor: "#ECF8FD",
                                    }}
                                />

                                <Chip
                                    size="small"
                                    label={`Completed: ${technician.workload?.completedWorkOrders ?? 0}`}
                                    sx={{
                                        height: 24,
                                        fontSize: 10,
                                        fontWeight: 600,
                                        color: "#059669",
                                        backgroundColor: "#ECFDEF",
                                    }}
                                />

                                <Chip
                                    size="small"
                                    label={`Total Assigned: ${technician.workload?.totalAssigned ?? 0}`}
                                    sx={{
                                        height: 24,
                                        fontSize: 10,
                                        fontWeight: 600,
                                        color: "#7C3AED",
                                        backgroundColor: "#F6ECFD",
                                    }}
                                />
                            </Stack>
                        </Stack>
                    </Paper>

                    {/* Profile information */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            border: "1px solid #E8EDF3",
                            borderRadius: 2,
                            mt: 1,
                            mb: 1,
                        }}
                    >

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Employee ID"
                                    value={technician.employeeId || "—"}
                                />
                            </Grid>

                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Phone"
                                    value={technician.phone || "—"}
                                />
                            </Grid>

                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Specialization"
                                    value={technician.specialization || "General"}
                                />
                            </Grid>

                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Experience"
                                    value={`${technician.experienceYears ?? 0} years`}
                                />
                            </Grid>

                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Joining Date"
                                    value={formatDate(technician.joiningDate)}
                                />
                            </Grid>

                            <Grid size={{ xs: 6, sm: 4 }}>
                                <InfoItem
                                    label="Account Created"
                                    value={formatDate(technician.createdAt)}
                                />
                            </Grid>
                        </Grid>

                        {technician.skills && technician.skills.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Typography
                                    sx={{
                                        fontSize: 9,
                                        fontWeight: 700,
                                        color: "#94A3B8",
                                        mb: 0.8,
                                    }}
                                >
                                    Skills
                                </Typography>

                                <Stack
                                    direction="row"
                                    sx={{
                                        flexWrap: "wrap",
                                        gap: 2,
                                    }}
                                >
                                    {technician.skills.map((skill, index) => (
                                        <Chip
                                            key={`${skill}-${index}`}
                                            size="small"
                                            label={skill}
                                            sx={{
                                                height: 23,
                                                fontSize: 10,
                                                color: "#2563EB",
                                                backgroundColor: "#EFF6FF",
                                            }}
                                        />
                                    ))}
                                </Stack>
                            </Box>
                        )}

                        {technician.notes && (
                            <Box sx={{ mt: 2 }}>
                                <Typography
                                    sx={{
                                        fontSize: 9,
                                        fontWeight: 700,
                                        color: "#94A3B8",
                                        mb: 0.5,
                                    }}
                                >
                                    Notes
                                </Typography>

                                <Typography sx={{ fontSize: 11, color: "#475569" }}>
                                    {technician.notes}
                                </Typography>
                            </Box>
                        )}
                    </Paper>

                    {/* Assigned work orders */}
                    <Paper
                        elevation={0}
                        sx={{
                            border: "1px solid #E8EDF3",
                            borderRadius: 2,
                            overflow: "hidden",
                            mb: 1.5,
                        }}
                    >
                        <Box sx={{ px: 2, py: 1.5 }}>
                            <Stack
                                direction="row"
                                sx={{
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >
                                <Box>
                                    <Typography
                                        sx={{
                                            fontSize: 12,
                                            fontWeight: 700,
                                            color: "#243B53",
                                        }}
                                    >
                                        Assigned Work Orders
                                    </Typography>

                                    <Typography
                                        sx={{
                                            fontSize: 10,
                                            color: "#94A3B8",
                                            mt: 0.3,
                                        }}
                                    >
                                        Recent assignments and completed work
                                    </Typography>
                                </Box>

                                <WorkOutlineRounded
                                    sx={{ fontSize: 19, color: "#94A3B8" }}
                                />
                            </Stack>
                        </Box>

                        <Divider />

                        {technician.assignedWorkOrders?.length ? (
                            <Stack divider={<Divider />} sx={{ display: 'flex', height: '40vh', overflowY: 'auto' }}>
                                {technician.assignedWorkOrders.map((workOrder) => (
                                    <WorkOrderItem
                                        key={workOrder._id}
                                        workOrder={workOrder}
                                    />
                                ))}
                            </Stack>
                        ) : (
                            <Box sx={{ py: 4, textAlign: "center" }}>
                                <Typography sx={{ fontSize: 11, color: "#94A3B8" }}>
                                    No assigned work orders found.
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Box>
            )}
        </Drawer>
    );
};

export default TechnicianDetailsDrawer;