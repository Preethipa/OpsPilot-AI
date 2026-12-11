
import { useEffect, useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Divider,
    Drawer,
    IconButton,
    Typography,
} from "@mui/material";
import {
    BusinessRounded,
    CloseRounded,
    LocationOnRounded,
    NotesRounded,
} from "@mui/icons-material";

import customerService from "../../services/customerService";
import type { Customer } from "../../services/customerService";

interface CustomerDetailsDrawerProps {
    open: boolean;
    customerId: string | null;
    onClose: () => void;
}

const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const CustomerDetailsDrawer = ({
    open,
    customerId,
    onClose,
}: CustomerDetailsDrawerProps) => {
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !customerId) return;

        let active = true;

        const fetchCustomer = async () => {
            try {
                setLoading(true);
                setError("");
                setCustomer(null);

                const response =
                    await customerService.getCustomerById(customerId);

                if (active) {
                    setCustomer(response);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load customer details"
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        void fetchCustomer();

        return () => {
            active = false;
        };
    }, [open, customerId]);

    const address = customer?.address;

    const details = customer
        ? [
            { label: "Customer Name", value: customer.customerName },
            { label: "Company", value: customer.companyName },
            { label: "Email", value: customer.email },
            { label: "Phone", value: customer.phone },
            {
                label: "Customer Type",
                value: customer.customerType
                    ? customer.customerType.charAt(0).toUpperCase() +
                      customer.customerType.slice(1)
                    : "Business",
            },
            {
                label: "Created Date",
                value: formatDate(customer.createdAt),
            },
        ]
        : [];

    const addressDetails = [
        { label: "Street", value: address?.street },
        { label: "City", value: address?.city },
        { label: "State", value: address?.state },
        { label: "Postal Code", value: address?.postalCode },
        { label: "Country", value: address?.country },
    ];

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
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
                    {/* Customer Information */}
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
                                color: "#FFFFFF",
                                flexShrink: 0,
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
                                Customer Details
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "text.secondary",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {customer?.customerName ?? "Loading..."}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Customer Status */}
                    {customer && (
                        <Chip
                            label={customer.isActive ? "Active" : "Inactive"}
                            size="small"
                            color={customer.isActive ? "success" : "default"}
                            sx={{
                                height: 22,
                                fontSize: 10,
                                fontWeight: 700,
                                flexShrink: 0,
                            }}
                        />
                    )}

                    {/* Close Button */}
                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{
                            color: "text.secondary",
                            flexShrink: 0,
                        }}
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
                    {loading ? (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                minHeight: 250,
                            }}
                        >
                            <CircularProgress size={26} />
                        </Box>
                    ) : error ? (
                        <Alert severity="error">{error}</Alert>
                    ) : customer ? (
                        <>
                            {/* General Information */}
                            <Box sx={{ mb: 3 }}>
                                <Typography
                                    sx={{
                                        fontSize: 13,
                                        fontWeight: 700,
                                        mb: 2,
                                    }}
                                >
                                    General Information
                                </Typography>

                                <Box
                                    sx={{
                                        display: "grid",
                                       gridTemplateColumns: {
    xs: "repeat(2, minmax(0, 1fr))",
    sm: "repeat(2, minmax(0, 1fr))",
},
                                        gap: 2,
                                    }}
                                >
                                    {details.map((item) => (
                                        <Box
                                            key={item.label}
                                            sx={{ minWidth: 0 }}
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: 10,
                                                    fontWeight: 600,
                                                    color: "text.secondary",
                                                    mb: 0.5,
                                                }}
                                            >
                                                {item.label}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    color: "text.primary",
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {item.value || "—"}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>

                            <Divider sx={{ mb: 2 }} />

                            {/* Address Information */}
                            <Box sx={{ mb: 3 }}>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 2,
                                    }}
                                >
                                    <LocationOnRounded
                                        sx={{
                                            fontSize: 19,
                                            color: "primary.main",
                                        }}
                                    />

                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                    >
                                        Address Information
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        display: "grid",
                                       gridTemplateColumns: {
    xs: "repeat(2, minmax(0, 1fr))",
    sm: "repeat(2, minmax(0, 1fr))",
},
                                        gap: 2,
                                    }}
                                >
                                    {addressDetails.map((item) => (
                                        <Box
                                            key={item.label}
                                            sx={{ minWidth: 0 }}
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: 10,
                                                    fontWeight: 600,
                                                    color: "text.secondary",
                                                    mb: 0.5,
                                                }}
                                            >
                                                {item.label}
                                            </Typography>

                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    color: "text.primary",
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {item.value || "—"}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>

                            <Divider sx={{ mb: 2 }} />

                            {/* Additional Information */}
                            <Box>
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        mb: 1.5,
                                    }}
                                >
                                    <NotesRounded
                                        sx={{
                                            fontSize: 19,
                                            color: "primary.main",
                                        }}
                                    />

                                    <Typography
                                        sx={{
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                    >
                                        Additional Information
                                    </Typography>
                                </Box>

                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        fontWeight: 500,
                                        color: "text.primary",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere",
                                        lineHeight: 1.7,
                                    }}
                                >
                                    {customer.notes || "No additional notes available."}
                                </Typography>
                            </Box>
                        </>
                    ) : null}
                </Box>
            </Box>
        </Drawer>
    );
};

export default CustomerDetailsDrawer;
