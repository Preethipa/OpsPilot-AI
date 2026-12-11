
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    Drawer,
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
    Tooltip,
    Typography,
    CircularProgress
} from "@mui/material";

import {
    AddOutlined,
    BusinessOutlined,
    CheckCircleOutlineRounded,
    DeleteOutlineRounded,
    EditOutlined,
    GroupsOutlined,
    PersonOutlineRounded,
    RefreshRounded,
    SearchRounded,
    VisibilityOutlined,
    BlockOutlined,
    NotesRounded,
    BusinessRounded,
    CloseRounded,
    ContactMailRounded,
    LocationOnRounded,
    BlockRounded
} from "@mui/icons-material";

import DashboardLayout from "../../layouts/DashboardLayout";

import customerService from "../../services/customerService";
import type {
    Customer,
    CustomerAddress,
    CustomerPayload,
} from "../../services/customerService";
import StatCard from "../../components/dashboard/StatCard";
import CustomerDetailsDrawer from "../../components/customers/CustomerDetailsDrawer";
import "../../styles/formStyles.css";
import { showConfirmDialog } from "../../utils/confirmDialog";
import { toast } from "react-toastify";


// CONSTANTS
const compactCell = {
    py: 0.8,
    px: 1.2,
    whiteSpace: "nowrap",
} as const;

const emptyForm: CustomerPayload = {
    customerName: "",
    companyName: "",
    email: "",
    phone: "",
    customerType: "business",
    address: {
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "",
    },
    notes: "",
};

// HELPER
function getErrorMessage(error: unknown): string {
    if (typeof error === "object" && error !== null && "response" in error) {
        const response = (
            error as { response?: { data?: { message?: string } } }
        ).response;

        return response?.data?.message || "Unable to complete the request.";
    }

    return error instanceof Error
        ? error.message
        : "Something went wrong. Please try again.";
}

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

function getCustomerTypeLabel(type?: string): string {
    return type === "individual" ? "Individual" : "Business";
}

function getCustomerLocation(customer: Customer): string {
    const address = customer.address;

    if (!address) return "—";

    return [address.city, address.state]
        .filter(Boolean)
        .join(", ") || "—";
}


// COMPONENT
function Customers() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");

    // Create / Edit dialog
    const [formOpen, setFormOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
        null
    );
    const [formData, setFormData] = useState<CustomerPayload>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [detailsOpen, setDetailsOpen] = useState(false);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
    interface CustomerFormErrors {
        customerName: string;
        companyName: string;
        email: string;
        phone: string;
        customerType: string;
        street: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        notes: string;
    }

    const initialFieldErrors: CustomerFormErrors = {
        customerName: "",
        companyName: "",
        email: "",
        phone: "",
        customerType: "",
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "",
        notes: "",
    };

    const [fieldErrors, setFieldErrors] =
        useState<CustomerFormErrors>(initialFieldErrors);

    // FETCH CUSTOMERS
    const fetchCustomers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await customerService.getCustomers();
            setCustomers(data);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchCustomers();
    }, [fetchCustomers]);

    // SUMMARY
    const summary = useMemo(
        () => ({
            total: customers.length,
            active: customers.filter((item) => item.isActive).length,
            inactive: customers.filter((item) => !item.isActive).length,
            business: customers.filter(
                (item) => item.customerType === "business"
            ).length,
        }),
        [customers]
    );

    // FILTER CUSTOMERS
    const filteredCustomers = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return customers.filter((customer) => {
            const matchesSearch =
                !searchValue ||
                customer.customerName.toLowerCase().includes(searchValue) ||
                (customer.companyName || "").toLowerCase().includes(searchValue) ||
                (customer.email || "").toLowerCase().includes(searchValue) ||
                (customer.phone || "").toLowerCase().includes(searchValue) ||
                getCustomerLocation(customer).toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && customer.isActive) ||
                (statusFilter === "inactive" && !customer.isActive);

            const matchesType =
                typeFilter === "all" || customer.customerType === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [customers, search, statusFilter, typeFilter]);

    // FORM HANDLERS
    const handleCreate = () => {
        setSelectedCustomer(null);
        setFormData({
            ...emptyForm,
            address: { ...emptyForm.address },
        });
        setFormError("");
        setFieldErrors({ ...initialFieldErrors });
        setFormOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setSelectedCustomer(customer);

        setFormData({
            customerName: customer.customerName || "",
            companyName: customer.companyName || "",
            email: customer.email || "",
            phone: customer.phone || "",
            customerType: customer.customerType || "business",
            address: {
                street: customer.address?.street || "",
                city: customer.address?.city || "",
                state: customer.address?.state || "",
                postalCode: customer.address?.postalCode || "",
                country: customer.address?.country || "",
            },
            notes: customer.notes || "",
        });

        setFieldErrors({ ...initialFieldErrors });
        setFormOpen(true);
    };

const validateCustomerForm = (
  formData: CustomerPayload
): CustomerFormErrors => {
  const errors: CustomerFormErrors = { ...initialFieldErrors };

  // Customer Name
  if (!formData.customerName?.trim()) {
    errors.customerName = "Customer name is required.";
  } else if (formData.customerName.trim().length < 2) {
    errors.customerName = "Customer name must contain at least 2 characters.";
  }

  // Company Name
  if (!formData.companyName?.trim()) {
    errors.companyName = "Company name is required.";
  } else if (formData.companyName.trim().length < 2) {
    errors.companyName = "Company name must contain at least 2 characters.";
  }

  // Email
  if (!formData.email?.trim()) {
    errors.email = "Email address is required.";
  } else {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
  }

  // Phone
  if (!formData.phone?.trim()) {
    errors.phone = "Phone number is required.";
  } else {
    const phonePattern = /^[6-9]\d{9}$/;

    if (!phonePattern.test(formData.phone.trim())) {
      errors.phone = "Enter a valid 10-digit mobile number.";
    }
  }

  // Customer Type
  if (!formData.customerType) {
    errors.customerType = "Please select customer type.";
  }

  // Street
  if (!formData.address?.street?.trim()) {
    errors.street = "Street address is required.";
  }

  // City
  if (!formData.address?.city?.trim()) {
    errors.city = "City is required.";
  }

  // State
  if (!formData.address?.state?.trim()) {
    errors.state = "State is required.";
  }

  // Postal Code
  if (!formData.address?.postalCode?.trim()) {
    errors.postalCode = "Postal code is required.";
  } else if (!/^\d{6}$/.test(formData.address.postalCode.trim())) {
    errors.postalCode = "Enter a valid 6-digit postal code.";
  }

  // Country
  if (!formData.address?.country?.trim()) {
    errors.country = "Country is required.";
  }

  return errors;
};

    const handleToggleStatus = (customer: Customer) => {
        const isDeactivating = customer.isActive;

        showConfirmDialog({
            title: isDeactivating ? "Deactivate Customer?" : "Activate Customer?",
            message: isDeactivating
                ? `Are you sure you want to deactivate "${customer.customerName}"? This customer will no longer be active.`
                : `Are you sure you want to activate "${customer.customerName}"?`,
            confirmText: isDeactivating ? "Deactivate" : "Activate",
            confirmColor: isDeactivating ? "#d97706" : "#059669",
            onConfirm: async () => {
                await customerService.updateCustomerStatus(
                    customer._id,
                    !customer.isActive
                );

                toast.success(
                    isDeactivating
                        ? "Customer deactivated successfully."
                        : "Customer activated successfully."
                );

                await fetchCustomers();
            },
        });
    };

    const handleDelete = (customer: Customer) => {
        showConfirmDialog({
            title: "Delete Customer?",
            message: `Are you sure you want to permanently delete "${customer.customerName}"? This action cannot be undone.`,
            confirmText: "Delete",
            confirmColor: "#dc2626",
            onConfirm: async () => {
                await customerService.deleteCustomer(customer._id);

                toast.success("Customer deleted successfully.");

                await fetchCustomers();
            },
        });
    };

    const handleCloseForm = () => {
        if (saving) return;

        setFormOpen(false);
        setSelectedCustomer(null);
        setFormData(emptyForm);
        setFormError("");
    };

    const handleFormChange = (
        field: string,
        value: string
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
         setFieldErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
    };

    const handleAddressChange = (
        field: keyof CustomerAddress,
        value: string
    ) => {
        setFormData((prev) => ({
            ...prev,
            address: {
                ...prev.address,
                [field]: value,
            },
        }));
         setFieldErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
    };

    const handleSubmit = async () => {
        if (saving) return;

        // Validate all fields
        const errors = validateCustomerForm(formData);

        setFieldErrors(errors);

        // Stop submission if validation fails
        if (Object.values(errors).some(Boolean)) {
            return;
        }

        try {
            setSaving(true);
            setFormError("");
            setError("");

            // Prepare customer payload
            const payload: CustomerPayload = {
                customerName: formData.customerName.trim(),
                companyName: formData.companyName?.trim() || "",
                email: formData.email?.trim() || "",
                phone: formData.phone?.trim() || "",
                customerType: formData.customerType,

                address: {
                    street: formData.address?.street?.trim() || "",
                    city: formData.address?.city?.trim() || "",
                    state: formData.address?.state?.trim() || "",
                    postalCode: formData.address?.postalCode?.trim() || "",
                    country: formData.address?.country?.trim() || "",
                },

                notes: formData.notes?.trim() || "",
            };

            // Update or Create Customer
            if (selectedCustomer) {
                await customerService.updateCustomer(
                    selectedCustomer._id,
                    payload
                );

                toast.success("Customer updated successfully.");
            } else {
                await customerService.createCustomer(payload);

                toast.success("Customer created successfully.");
            }

            // Close Drawer and reset form
            setFormOpen(false);
            setSelectedCustomer(null);
            setFieldErrors({ ...initialFieldErrors });

            // Refresh customer list
            await fetchCustomers();

        } catch (err) {
            const message = getErrorMessage(err);

            setFormError(message);
            toast.error(message);

        } finally {
            setSaving(false);
        }
    };

    const handleViewCustomer = (customerId: string) => {
        setSelectedCustomerId(customerId);
        setDetailsOpen(true);
    };

    const handleReset = () => {
        setSearch("");
        setStatusFilter("all");
        setTypeFilter("all");
        void fetchCustomers();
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
                        borderRadius: 2,
                        px: 2,
                        py: 1.5,
                        mb: 0.5,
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
                            bgcolor: "rgba(11,115,219,0.14)",
                        }}
                    >
                        <GroupsOutlined sx={{ fontSize: 19, color: "#0B73DB" }} />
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
                            Manage your customers
                        </Typography>

                        <Typography
                            sx={{ fontSize: 10, color: "#56627A", mt: 0.2 }}
                        >
                            Admin Workspace · Manage customer information and accounts
                        </Typography>
                    </Box>

                    <Button
                        variant="contained"
                        startIcon={<AddOutlined />}
                        onClick={handleCreate}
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
                        Add Customer
                    </Button>
                </Box>

                {/* STATISTICS */}
                <Grid container spacing={1.2} sx={{ mb: 1 }}>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Total Customers"
                            value={summary.total}
                            subtitle="All registered customers"
                            icon={<GroupsOutlined />}
                            iconColor="#E99A27"
                            iconBackground="#FFF4E3"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Active Customers"
                            value={summary.active}
                            subtitle="Currently active accounts"
                            icon={<CheckCircleOutlineRounded />}
                            iconColor="#20B486"
                            iconBackground="#E5F8F1"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Inactive Customers"
                            value={summary.inactive}
                            subtitle="Deactivated accounts"
                            icon={<BlockOutlined />}
                            iconColor="#DC6262"
                            iconBackground="#FDECEC"
                        />
                    </Grid>

                    <Grid size={{ xs: 6, md: 3 }}>
                        <StatCard
                            title="Business Customers"
                            value={summary.business}
                            subtitle="Registered business accounts"
                            icon={<BusinessOutlined />}
                            iconColor="#7567F5"
                            iconBackground="#F0EEFF"
                        />
                    </Grid>
                </Grid>

                {/* CUSTOMERS TABLE CARD */}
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
                            py: 1,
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
                                All Customers
                            </Typography>

                            <Typography
                                sx={{ mt: 0.2, fontSize: 11, color: "#929CAF" }}
                            >
                                View and manage all registered customers
                            </Typography>
                        </Box>

                        <Chip
                            label={`${filteredCustomers.length} Customers`}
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
                            py: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                            borderBottom: "1px solid #EEF0F6",
                        }}
                    >
                        <TextField
                            size="small"
                            placeholder="Search customers..."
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
                                minWidth: { xs: 0, sm: 130 },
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
                                <MenuItem value="inactive">Inactive</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl
                            size="small"
                            sx={{
                                minWidth: { xs: 0, sm: 130 },
                                flex: { xs: 1, sm: "initial" },
                                "& .MuiOutlinedInput-root": {
                                    minHeight: 38,
                                    borderRadius: 1.5,
                                    bgcolor: "#FAFBFD",
                                },
                            }}
                        >
                            <Select
                                value={typeFilter}
                                onChange={(event) => setTypeFilter(event.target.value)}
                                sx={{ fontSize: 12 }}
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                <MenuItem value="business">Business</MenuItem>
                                <MenuItem value="individual">Individual</MenuItem>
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
                            onClose={() => setError("")}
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
                    ) : filteredCustomers.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: "center" }}>
                            <GroupsOutlined
                                sx={{ fontSize: 36, color: "#CBD2DF", mb: 1 }}
                            />

                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "#56627A",
                                }}
                            >
                                No customers found
                            </Typography>

                            <Typography
                                sx={{ mt: 0.5, fontSize: 11, color: "#929CAF" }}
                            >
                                Try changing your search or filters.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer sx={{ maxHeight: 450 }}>
                            <Table stickyHeader size="small" sx={{ minWidth: 900 }}>
                                <TableHead>
                                    <TableRow>
                                        {[
                                            "Customer",
                                            "Company",
                                            "Contact",
                                            "Location",
                                            "Type",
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
                                                    py: 0.5,
                                                    borderBottom: "1px solid #EEF0F6",
                                                }}
                                            >
                                                {heading}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filteredCustomers.map((customer) => (
                                        <TableRow
                                            key={customer._id}
                                            hover
                                            sx={{
                                                "&:last-child td": { borderBottom: 0 },
                                                "&:hover": { bgcolor: "#FAFBFF" },
                                            }}
                                        >
                                            {/* CUSTOMER */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography
                                                    sx={{
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                        color: "#3949AB",
                                                    }}
                                                >
                                                    {customer.customerName}
                                                </Typography>

                                                <Typography
                                                    sx={{
                                                        mt: 0.3,
                                                        fontSize: 10,
                                                        color: "#929CAF",
                                                    }}
                                                >
                                                    {customer._id.slice(-8).toUpperCase()}
                                                </Typography>
                                            </TableCell>

                                            {/* COMPANY */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 11,
                                                    color: "#56627A",
                                                }}
                                            >
                                                {customer.companyName || "—"}
                                            </TableCell>

                                            {/* CONTACT */}
                                            <TableCell sx={{ ...compactCell, py: 1.1 }}>
                                                <Typography
                                                    sx={{ fontSize: 11, color: "#56627A" }}
                                                >
                                                    {customer.email || "—"}
                                                </Typography>

                                                <Typography
                                                    sx={{ mt: 0.3, fontSize: 10, color: "#929CAF" }}
                                                >
                                                    {customer.phone || "—"}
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
                                                {getCustomerLocation(customer)}
                                            </TableCell>

                                            {/* TYPE */}
                                            <TableCell sx={compactCell}>
                                                <Chip
                                                    size="small"
                                                    icon={
                                                        customer.customerType === "individual" ? (
                                                            <PersonOutlineRounded />
                                                        ) : (
                                                            <BusinessOutlined />
                                                        )
                                                    }
                                                    label={getCustomerTypeLabel(customer.customerType)}
                                                    sx={{
                                                        height: 23,
                                                        fontSize: 10,
                                                        fontWeight: 600,
                                                        bgcolor:
                                                            customer.customerType === "individual"
                                                                ? "#F0EEFF"
                                                                : "#E7F6FC",
                                                        color:
                                                            customer.customerType === "individual"
                                                                ? "#7567F5"
                                                                : "#168FCE",
                                                        "& .MuiChip-icon": {
                                                            fontSize: 14,
                                                            color: "inherit",
                                                        },
                                                    }}
                                                />
                                            </TableCell>

                                            {/* STATUS */}
                                            <TableCell sx={compactCell}>
                                                <Chip
                                                    size="small"
                                                    label={customer.isActive ? "Active" : "Inactive"}
                                                    sx={{
                                                        height: 22,
                                                        fontSize: 10,
                                                        fontWeight: 600,
                                                        bgcolor: customer.isActive
                                                            ? "#E5F8F1"
                                                            : "#FDECEC",
                                                        color: customer.isActive
                                                            ? "#15966D"
                                                            : "#DC6262",
                                                    }}
                                                />
                                            </TableCell>

                                            {/* CREATED DATE */}
                                            <TableCell
                                                sx={{
                                                    ...compactCell,
                                                    fontSize: 10,
                                                    color: "#7C879D",
                                                }}
                                            >
                                                {formatDate(customer.createdAt)}
                                            </TableCell>

                                            {/* ACTION */}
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
                                                    <Tooltip title="View customer details">
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() => handleViewCustomer(customer._id)}
                                                        >
                                                            <VisibilityOutlined sx={{ fontSize: 18 }} />
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title="Edit customer">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleEdit(customer)}
                                                            sx={{
                                                                color: "#64748b",
                                                                "&:hover": {
                                                                    color: "#2563eb",
                                                                    bgcolor: "#eff6ff",
                                                                },
                                                            }}
                                                        >
                                                            <EditOutlined fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip
                                                        title={
                                                            customer.isActive
                                                                ? "Deactivate customer"
                                                                : "Activate customer"
                                                        }
                                                    >
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleToggleStatus(customer)}
                                                            sx={{
                                                                color: customer.isActive
                                                                    ? "#D97706"
                                                                    : "#15966D",
                                                            }}
                                                        >
                                                            {customer.isActive ? (
                                                                <BlockRounded fontSize="small" />
                                                            ) : (
                                                                <CheckCircleOutlineRounded fontSize="small" />
                                                            )}
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title="Delete customer">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleDelete(customer)}
                                                            sx={{ color: '#dc2626' }}
                                                        >
                                                            <DeleteOutlineRounded fontSize="small" />
                                                        </IconButton>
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

            {/* CREATE / EDIT CUSTOMER DIALOG */}
            <Drawer
                anchor="right"
                open={formOpen}
                onClose={handleCloseForm}
                sx={{
                    "& .MuiDrawer-paper": {
                        width: {
                            xs: "100%",
                            sm: 480,
                            md: 500,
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
                                    color: "#fff",
                                }}
                            >
                                <BusinessRounded sx={{ fontSize: 19 }} />
                            </Avatar>

                            <Box sx={{ minWidth: 0 }}>
                                <Typography
                                    sx={{
                                        fontSize: 15,
                                        fontWeight: 700,
                                        color: "text.primary",
                                    }}
                                >
                                    {selectedCustomer ? "Edit Customer" : "Add New Customer"}
                                </Typography>

                                <Typography
                                    sx={{
                                        fontSize: 11,
                                        color: "text.secondary",
                                    }}
                                >
                                    Enter customer information and contact details.
                                </Typography>
                            </Box>
                        </Box>

                        <IconButton
                            onClick={handleCloseForm}
                            disabled={saving}
                            size="small"
                            sx={{ color: "text.secondary", flexShrink: 0 }}
                        >
                            <CloseRounded fontSize="small" />
                        </IconButton>
                    </Box>

                    {/* Drawer Content */}
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: 0,
                            overflowY: "auto",
                            p: 2,
                            "&::-webkit-scrollbar": {
                                width: 5,
                            },
                            "&::-webkit-scrollbar-thumb": {
                                bgcolor: "divider",
                                borderRadius: 5,
                            },
                        }}
                    >
                        <Stack spacing={2}>
                            {formError && (
                                <Alert severity="error" sx={{ fontSize: 12 }}>
                                    {formError}
                                </Alert>
                            )}

                            {/* Basic Information */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1.75,
                                    }}
                                >
                                    <PersonOutlineRounded
                                        sx={{ fontSize: 19, color: "primary.main" }}
                                    />

                                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                        Basic Information
                                    </Typography>
                                </Box>

                                <Grid container spacing={2.5}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            className="form-input"
                                            label="Customer Name"
                                            required
                                            size="small"
                                            fullWidth
                                            value={formData.customerName}
                                            onChange={(event) =>
                                                handleFormChange("customerName", event.target.value)
                                            }
                                            error={Boolean(fieldErrors.customerName)}
                                            helperText={fieldErrors.customerName}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            className="form-input"
                                            label="Company Name"
                                            size="small"
                                            fullWidth
                                            value={formData.companyName || ""}
                                            required
                                            onChange={(event) =>
                                                handleFormChange("companyName", event.target.value)
                                            }
                                            error={Boolean(fieldErrors.companyName)}
                                            helperText={fieldErrors.companyName}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12 }}>
                                        <FormControl
                                            className="form-input"
                                            size="small"
                                            fullWidth
                                        >
                                            <InputLabel>Customer Type</InputLabel>

                                            <Select
                                                label="Customer Type"
                                                value={formData.customerType || "business"}
                                                onChange={(event) =>
                                                    handleFormChange("customerType", event.target.value)
                                                }
                                            >
                                                <MenuItem value="business">Business</MenuItem>
                                                <MenuItem value="individual">Individual</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                </Grid>
                            </Box>

                            <Divider />

                            {/* Contact Information */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1.75,
                                    }}
                                >
                                    <ContactMailRounded
                                        sx={{ fontSize: 19, color: "primary.main" }}
                                    />

                                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                        Contact Information
                                    </Typography>
                                </Box>

                                <Grid container spacing={2.5}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            className="form-input"
                                            label="Email Address"
                                            type="email"
                                            size="small"
                                            fullWidth
                                            required
                                            value={formData.email || ""}
                                            onChange={(event) =>
                                                handleFormChange("email", event.target.value)
                                            }
                                            error={Boolean(fieldErrors.email)}
                                            helperText={fieldErrors.email}
                                        />
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            className="form-input"
                                            label="Phone Number"
                                            size="small"
                                            fullWidth
                                            value={formData.phone || ""}
                                            onChange={(event) =>
                                                handleFormChange("phone", event.target.value)
                                            }
                                            required
                                            error={Boolean(fieldErrors.phone)}
                                            helperText={fieldErrors.phone}
                                        />
                                    </Grid>
                                </Grid>
                            </Box>

                            <Divider />

                            {/* Address Information */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1.75,
                                    }}
                                >
                                    <LocationOnRounded
                                        sx={{ fontSize: 19, color: "primary.main" }}
                                    />

                                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                        Address Information
                                    </Typography>
                                </Box>

                                <Stack spacing={2.5}>
                                    <TextField
                                        className="form-input"
                                        label="Street"
                                        size="small"
                                        fullWidth
                                        required
                                        value={formData.address?.street || ""}
                                        onChange={(event) =>
                                            handleAddressChange("street", event.target.value)
                                        }
                                        error={Boolean(fieldErrors.street)}
                                        helperText={fieldErrors.street}
                                    />

                                    <Grid container spacing={1.5}>
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                className="form-input"
                                                label="City"
                                                size="small"
                                                fullWidth
                                                value={formData.address?.city || ""}
                                                onChange={(event) =>
                                                    handleAddressChange("city", event.target.value)
                                                }
                                                required
                                                error={Boolean(fieldErrors.city)}
                                                helperText={fieldErrors.city}
                                            />
                                        </Grid>

                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                className="form-input"
                                                label="State"
                                                size="small"
                                                fullWidth
                                                value={formData.address?.state || ""}
                                                onChange={(event) =>
                                                    handleAddressChange("state", event.target.value)
                                                }
                                                required
                                                error={Boolean(fieldErrors.state)}
                                                helperText={fieldErrors.state}
                                            />
                                        </Grid>

                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                className="form-input"
                                                label="Postal Code"
                                                size="small"
                                                fullWidth
                                                value={formData.address?.postalCode || ""}
                                                onChange={(event) =>
                                                    handleAddressChange("postalCode", event.target.value)
                                                }
                                                required
                                                error={Boolean(fieldErrors.postalCode)}
                                                helperText={fieldErrors.postalCode}
                                            />
                                        </Grid>

                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                className="form-input"
                                                label="Country"
                                                size="small"
                                                fullWidth
                                                value={formData.address?.country || ""}
                                                onChange={(event) =>
                                                    handleAddressChange("country", event.target.value)
                                                }
                                                required
                                                error={Boolean(fieldErrors.country)}
                                                helperText={fieldErrors.country}
                                            />
                                        </Grid>
                                    </Grid>
                                </Stack>
                            </Box>

                            <Divider />

                            {/* Additional Information */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1.75,
                                    }}
                                >
                                    <NotesRounded
                                        sx={{ fontSize: 19, color: "primary.main" }}
                                    />

                                    <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                        Additional Information
                                    </Typography>
                                </Box>

                                <TextField
                                    className="form-input"
                                    label="Notes"
                                    size="small"
                                    fullWidth
                                    multiline
                                    minRows={6}
                                    value={formData.notes || ""}
                                    onChange={(event) =>
                                        handleFormChange("notes", event.target.value)
                                    }
                                />
                            </Box>
                        </Stack>
                    </Box>

                    {/* Fixed Footer */}
                    <Divider />

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: 1,
                            px: 2,
                            py: 1.5,
                            bgcolor: "background.paper",
                        }}
                    >
                        <Button
                            onClick={handleCloseForm}
                            disabled={saving}
                            sx={{
                                textTransform: "none",
                                color: "text.secondary",
                                fontSize: 12,
                            }}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            disabled={saving}
                            sx={{
                                textTransform: "none",
                                fontSize: 12,
                                bgcolor: "#3949AB",
                                "&:hover": {
                                    bgcolor: "#303F9F",
                                },
                            }}
                        >
                            {saving ? (
                                <CircularProgress size={18} color="inherit" />
                            ) : selectedCustomer ? (
                                "Save Changes"
                            ) : (
                                "Create Customer"
                            )}
                        </Button>
                    </Box>
                </Box>
            </Drawer>



            <CustomerDetailsDrawer
                open={detailsOpen}
                customerId={selectedCustomerId}
                onClose={() => {
                    setDetailsOpen(false);
                    setSelectedCustomerId(null);
                }}
            />
        </DashboardLayout>
    );
}

export default Customers;
