
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Divider,
    Drawer,
    Grid,
    IconButton,
    MenuItem,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";

import {
    AddOutlined,
    CloseOutlined,
    Inventory2Outlined,
} from "@mui/icons-material";

import assetService from "../../services/assetService";
import type { AssetPayload, AssetStatus } from "../../services/assetService";

import customerService from "../../services/customerService";
import type { Customer } from "../../services/customerService";

import userService from "../../services/userService";
import type { User } from "../../services/userService";

import "react-confirm-alert/src/react-confirm-alert.css";
import { toast } from "react-toastify";

import AssetStatusChip from "../common/AssetStatusChip";

interface AssetFormDrawerProps {
    open: boolean;
    assetId: string | null;
    onClose: () => void;
    onSuccess: (message: string) => void;
}

interface AssetFormData {
    assetName: string;
    assetCode: string;
    customer: string;
    category: string;
    manufacturer: string;
    assignedTechnician: string;
    model: string;
    serialNumber: string;
    purchaseDate: string;
    warrantyExpiry: string;
    location: string;
    description: string;
}

type FieldErrors = Partial<Record<keyof AssetFormData, string>>;

const assetCategories = [
    "IT Equipment",
    "Machinery",
    "Vehicle",
    "Electrical Equipment",
    "HVAC",
    "Tools & Equipment",
    "Furniture",
    "Other",
];

const getTodayDateInput = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const getEmptyForm = (): AssetFormData => ({
    assetName: "",
    assetCode: "",
    customer: "",
    category: "IT Equipment",
    manufacturer: "",
    assignedTechnician: "",
    model: "",
    serialNumber: "",
    purchaseDate: getTodayDateInput(),
    warrantyExpiry: getTodayDateInput(),
    location: "",
    description: "",
});

function formatDateInput(value?: string): string {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getReferenceId(
    value: string | { _id: string } | null | undefined
): string {
    if (!value) return "";

    return typeof value === "string" ? value : value._id;
}

function getErrorMessage(error: unknown): string {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = (
            error as {
                response?: { data?: { message?: string } };
            }
        ).response;

        return response?.data?.message || "Unable to complete the request.";
    }

    return error instanceof Error
        ? error.message
        : "Something went wrong. Please try again.";
}

function AssetFormDrawer({
    open,
    assetId,
    onClose,
    onSuccess,
}: AssetFormDrawerProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const isEditMode = Boolean(assetId);

    const [formData, setFormData] = useState<AssetFormData>(getEmptyForm);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [technicians, setTechnicians] = useState<User[]>([]);

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [assetStatus, setAssetStatus] = useState<AssetStatus>("active");

    const handleChange = (field: keyof AssetFormData, value: string) => {
        setFormData((previous) => ({
            ...previous,
            [field]: field === "assetCode" ? value.toUpperCase() : value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [field]: "",
        }));
    };

    useEffect(() => {
        if (!open) return;

        let active = true;

        const loadFormData = async () => {
            try {
                setLoading(true);
                setError("");
                setFieldErrors({});
                setFormData(getEmptyForm());
                setAssetStatus("active");

                const [customerResponse, technicianResponse] =
                    await Promise.all([
                        customerService.getCustomers(),
                        userService.getTechnicians(),
                    ]);

                if (!active) return;

                setCustomers(customerResponse);

                const activeTechnicians = technicianResponse.filter(
                    (technician) =>
                        technician.role === "technician" &&
                        technician.isActive
                );

                setTechnicians(activeTechnicians);

                if (assetId) {
                    const asset = await assetService.getAssetById(assetId);

                    if (!active) return;

                    setFormData({
                        assetName: asset.assetName || "",
                        assetCode: asset.assetCode || "",
                        customer: getReferenceId(asset.customer),
                        category: asset.category || "",
                        manufacturer: asset.manufacturer || "",
                        assignedTechnician: getReferenceId(
                            asset.assignedTechnician
                        ),
                        model: asset.model || "",
                        serialNumber: asset.serialNumber || "",
                        purchaseDate: formatDateInput(asset.purchaseDate),
                        warrantyExpiry: formatDateInput(asset.warrantyExpiry),
                        location: asset.location || "",
                        description: asset.description || "",
                    });

                    setAssetStatus(asset.status || "active");
                } else {
                    const firstActiveCustomer = customerResponse.find(
                        (customer) => customer.isActive
                    );

                    setFormData({
                        ...getEmptyForm(),
                        customer: firstActiveCustomer?._id || "",
                        assignedTechnician:
                            activeTechnicians[0]?._id || "",
                    });
                }
            } catch (err) {
                if (active) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void loadFormData();

        return () => {
            active = false;
        };
    }, [open, assetId]);

    const validateForm = (): boolean => {
        const errors: FieldErrors = {};

        if (formData.assetName.trim().length < 2) {
            errors.assetName =
                "Asset name must contain at least 2 characters.";
        }

        if (!formData.customer) {
            errors.customer = "Please select a customer.";
        }

        if (formData.category.trim().length < 2) {
            errors.category =
                "Category must contain at least 2 characters.";
        }

        if (
            formData.purchaseDate &&
            formData.warrantyExpiry &&
            formData.warrantyExpiry < formData.purchaseDate
        ) {
            errors.warrantyExpiry =
                "Warranty expiry cannot be before the purchase date.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    const handleClose = () => {
        if (submitting) return;

        setFormData(getEmptyForm());
        setFieldErrors({});
        setError("");

        onClose();
    };

    const handleSubmit = async () => {
        if (submitting || !validateForm()) return;

        try {
            setSubmitting(true);
            setError("");

            const payload: AssetPayload = {
                assetName: formData.assetName.trim(),
                customer: formData.customer,
                category: formData.category.trim(),
                manufacturer: formData.manufacturer.trim(),
                assignedTechnician:
                    formData.assignedTechnician || null,
                model: formData.model.trim(),
                serialNumber: formData.serialNumber.trim(),
                location: formData.location.trim(),
                description: formData.description.trim(),
            };

            if (formData.purchaseDate) {
                payload.purchaseDate = formData.purchaseDate;
            }

            if (formData.warrantyExpiry) {
                payload.warrantyExpiry = formData.warrantyExpiry;
            }

            if (assetId) {
                await assetService.updateAsset(assetId, payload);
                onSuccess("Asset updated successfully.");
            } else {
                const createdAsset =
                    await assetService.createAsset(payload);

                onSuccess(
                    `Asset created successfully. Generated Code: ${createdAsset.assetCode}`
                );
            }

            setFormData(getEmptyForm());
            setFieldErrors({});
            onClose();
        } catch (err) {
            const message = getErrorMessage(err);

            setError(message);
            toast.error(message);
        } finally {
            setSubmitting(false);
        }
    };

    const availableCustomers = customers.filter(
        (customer) =>
            customer.isActive || customer._id === formData.customer
    );

    const fieldProps = {
        fullWidth: true,
        size: "small" as const,
        className: "form-input",
    };

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={handleClose}
            slotProps={{
                paper: {
                    sx: {
                        width: { xs: "100%", sm: 480, md: 520 },
                        height: "100dvh",
                        maxHeight: "100dvh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        bgcolor: "#F8FAFC",
                    },
                },
            }}
        >
            {/* HEADER */}
            <Box
                sx={{
                    px: 2,
                    py: 1.7,
                    bgcolor: "#FFFFFF",
                    borderBottom: "1px solid #EEF0F6",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.3,
                    flexShrink: 0,
                }}
            >
                <Avatar
                    sx={{
                        width: 38,
                        height: 38,
                        bgcolor: "#EEF2FF",
                        color: "#4F46E5",
                    }}
                >
                    <Inventory2Outlined fontSize="small" />
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        sx={{
                            fontSize: 15,
                            fontWeight: 800,
                            color: "#18233D",
                        }}
                    >

                        {isEditMode ? "Edit Asset" : "Create Asset"}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 10,
                            color: "#929CAF",
                            mt: 0.2,
                        }}
                    >
                        {isEditMode
                            ? formData.assetCode
                            : "Register a new operational asset"}
                    </Typography>
                </Box>

                <AssetStatusChip status={assetStatus} />

                <IconButton
                    size="small"
                    onClick={handleClose}
                    disabled={submitting}
                    aria-label="Close asset form"
                >
                    <CloseOutlined fontSize="small" />
                </IconButton>
            </Box>

            {/* SCROLLABLE BODY */}
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: "auto",
                    p: 1,
                    bgcolor: "#F8FAFC",
                    "&::-webkit-scrollbar": {
                        width: 5,
                    },
                    "&::-webkit-scrollbar-thumb": {
                        bgcolor: "#CBD5E1",
                        borderRadius: 5,
                    },
                }}
            >
                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 2, fontSize: 12 }}
                    >
                        {error}
                    </Alert>
                )}

                {loading ? (
                    <Box
                        sx={{
                            minHeight: 220,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CircularProgress size={28} />
                    </Box>
                ) : (
                    <Stack spacing={1}>
                        {/* ASSET INFORMATION */}
                        <Box
                            sx={{
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EEF0F6",
                                borderRadius: 2,
                                p: 1.8,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: "#18233D",
                                    mb: 0.3,
                                }}
                            >
                                Asset Information
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 10,
                                    color: "#929CAF",
                                    mb: 1.5,
                                }}
                            >
                                Enter the asset's basic identification details.
                            </Typography>

                            <Stack spacing={1.5}>
                                <Grid container spacing={1.2}>
                                    <Grid
                                        size={{
                                            xs: 12,
                                            sm: 7,
                                        }}
                                    >
                                        <TextField
                                            {...fieldProps}
                                            required
                                            label="Asset Name"
                                            placeholder="Enter asset name"
                                            value={formData.assetName}
                                            onChange={(event) =>
                                                handleChange(
                                                    "assetName",
                                                    event.target.value
                                                )
                                            }
                                            error={Boolean(
                                                fieldErrors.assetName
                                            )}
                                            helperText={fieldErrors.assetName}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 5 }}>
                                        <TextField
                                            {...fieldProps}
                                            select
                                            required
                                            label="Category"
                                            value={formData.category}
                                            onChange={(event) =>
                                                handleChange(
                                                    "category",
                                                    event.target.value
                                                )
                                            }
                                            error={Boolean(
                                                fieldErrors.category
                                            )}
                                            helperText={fieldErrors.category}
                                        >
                                            {assetCategories.map((category) => (
                                                <MenuItem
                                                    key={category}
                                                    value={category}
                                                >
                                                    {category}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                </Grid>

                                {/* ASSET OWNER */}
                                <TextField
                                    {...fieldProps}
                                    select
                                    required
                                    label="Asset Owner (Customer)"
                                    value={formData.customer}
                                    onChange={(event) =>
                                        handleChange(
                                            "customer",
                                            event.target.value
                                        )
                                    }
                                    error={Boolean(fieldErrors.customer)}
                                    helperText={
                                        fieldErrors.customer ||
                                        "Select the customer who owns this asset."
                                    }
                                >
                                    {availableCustomers.map((customer) => (
                                        <MenuItem
                                            key={customer._id}
                                            value={customer._id}
                                            disabled={!customer.isActive}
                                        >
                                            {customer.customerName}
                                            {customer.companyName
                                                ? ` - ${customer.companyName}`
                                                : ""}
                                            {!customer.isActive ? " (Inactive)" : ""}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                        </Box>

                        {/* TECHNICAL DETAILS */}
                        <Box
                            sx={{
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EEF0F6",
                                borderRadius: 2,
                                p: 1.8,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: "#18233D",
                                    mb: 0.3,
                                }}
                            >
                                Technical Details
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 10,
                                    color: "#929CAF",
                                    mb: 1.5,
                                }}
                            >
                                Add manufacturer and identification information.
                            </Typography>

                            <Stack spacing={1.5}>
                                <Grid container spacing={1.2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            {...fieldProps}
                                            label="Manufacturer"
                                            placeholder="e.g. Dell, HP, Lenovo"
                                            value={formData.manufacturer}
                                            onChange={(event) =>
                                                handleChange(
                                                    "manufacturer",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 6, sm: 6 }}>
                                        <TextField
                                            {...fieldProps}
                                            label="Model"
                                            value={formData.model}
                                            onChange={(event) =>
                                                handleChange(
                                                    "model",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 6, sm: 4 }}>
                                        <TextField
                                            {...fieldProps}
                                            label="Serial Number"
                                            value={formData.serialNumber}
                                            onChange={(event) =>
                                                handleChange(
                                                    "serialNumber",
                                                    event.target.value
                                                )
                                            }
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 8 }}>
                                        <TextField
                                            {...fieldProps}
                                            select
                                            label="Assigned Technician"
                                            value={formData.assignedTechnician}
                                            onChange={(event) =>
                                                handleChange(
                                                    "assignedTechnician",
                                                    event.target.value
                                                )
                                            }
                                            helperText="Optional. Select the technician responsible for this asset."
                                        >
                                            <MenuItem value="">
                                                <em>Not assigned</em>
                                            </MenuItem>

                                            {technicians.map((technician) => (
                                                <MenuItem
                                                    key={technician._id}
                                                    value={technician._id}
                                                >
                                                    {technician.name}
                                                    {technician.email
                                                        ? ` (${technician.email})`
                                                        : ""}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                </Grid>




                            </Stack>
                        </Box>

                        {/* PURCHASE AND WARRANTY */}
                        <Box
                            sx={{
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EEF0F6",
                                borderRadius: 2,
                                p: 1.8,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: "#18233D",
                                    mb: 0.3,
                                }}
                            >
                                Purchase & Warranty
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 10,
                                    color: "#929CAF",
                                    mb: 1.5,
                                }}
                            >
                                These details are optional.
                            </Typography>

                            <Grid container spacing={1.2}>
                                <Grid size={{ xs: 6, sm: 6 }}>
                                    <TextField
                                        {...fieldProps}
                                        type="date"
                                        label="Purchase Date"
                                        value={formData.purchaseDate}
                                        onChange={(event) =>
                                            handleChange(
                                                "purchaseDate",
                                                event.target.value
                                            )
                                        }
                                        slotProps={{
                                            inputLabel: { shrink: true },
                                        }}
                                    />
                                </Grid>

                                <Grid size={{ xs: 6, sm: 6 }}>
                                    <TextField
                                        {...fieldProps}
                                        type="date"
                                        label="Warranty Expiry"
                                        value={formData.warrantyExpiry}
                                        onChange={(event) =>
                                            handleChange(
                                                "warrantyExpiry",
                                                event.target.value
                                            )
                                        }
                                        error={Boolean(
                                            fieldErrors.warrantyExpiry
                                        )}
                                        helperText={
                                            fieldErrors.warrantyExpiry
                                        }
                                        slotProps={{
                                            inputLabel: { shrink: true },
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Box>

                        {/* LOCATION AND DESCRIPTION */}
                        <Box
                            sx={{
                                bgcolor: "#FFFFFF",
                                border: "1px solid #EEF0F6",
                                borderRadius: 2,
                                p: 1.8,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: "#18233D",
                                    mb: 0.3,
                                }}
                            >
                                Additional Information
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 10,
                                    color: "#929CAF",
                                    mb: 1.5,
                                }}
                            >
                                Specify where the asset is located and add notes.
                            </Typography>

                            <Stack spacing={1.5}>
                                <TextField
                                    {...fieldProps}
                                    label="Location"
                                    placeholder="e.g. Chennai Office - Floor 2"
                                    value={formData.location}
                                    onChange={(event) =>
                                        handleChange(
                                            "location",
                                            event.target.value
                                        )
                                    }
                                />

                                <TextField
                                    {...fieldProps}
                                    multiline
                                    minRows={3}
                                    label="Description"
                                    placeholder="Enter asset description..."
                                    value={formData.description}
                                    onChange={(event) =>
                                        handleChange(
                                            "description",
                                            event.target.value
                                        )
                                    }
                                />
                            </Stack>
                        </Box>
                    </Stack>
                )}
            </Box>

            {/* FIXED FOOTER */}
            <Divider />

            <Box
                sx={{
                    px: 2,
                    py: 1.5,
                    bgcolor: "#FFFFFF",
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                    flexShrink: 0,
                }}
            >
                <Button
                    variant="outlined"
                    onClick={handleClose}
                    disabled={submitting}
                    sx={{
                        textTransform: "none",
                        fontSize: 12,
                        borderRadius: 1.5,
                        borderColor: "#E2E6EF",
                        color: "#56627A",
                    }}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    startIcon={
                        submitting ? (
                            <CircularProgress size={14} color="inherit" />
                        ) : !isEditMode ? (
                            <AddOutlined />
                        ) : undefined
                    }
                    onClick={() => void handleSubmit()}
                    disabled={loading || submitting}
                    sx={{
                        minWidth: 125,
                        bgcolor: "#4F46E5",
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 600,
                        borderRadius: 1.5,
                        "&:hover": {
                            bgcolor: "#4338CA",
                        },
                    }}
                >
                    {submitting
                        ? "Saving..."
                        : isEditMode
                            ? "Update Asset"
                            : "Create Asset"}
                </Button>
            </Box>
        </Drawer>
    );
}

export default AssetFormDrawer;
