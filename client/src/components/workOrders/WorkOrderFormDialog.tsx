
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

import AddOutlined from "@mui/icons-material/AddOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";

import customerService, {
  type Customer,
} from "../../services/customerService";

import assetService, {
  type Asset,
} from "../../services/assetService";

import userService, {
  type User,
} from "../../services/userService";

import workOrderService from "../../services/workOrderService";

import type {
  WorkOrder,
  WorkOrderServiceType,
  WorkOrderPriority,
} from "../../types/workOrder.types";
import "../../styles/formStyles.css";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

interface WorkOrderFormDialogProps {
  open: boolean;
  workOrderId: string | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface WorkOrderFormData {
  title: string;
  description: string;
  customer: string;
  asset: string;
  assignedTechnician: string;
  serviceType: WorkOrderServiceType;
  priority: WorkOrderPriority;
  scheduledDate: string;
  dueDate: string;
}

type IdReference =
  | string
  | { _id: string }
  | null
  | undefined;

// --------------------------------------------------
// INITIAL FORM DATA
// --------------------------------------------------

const initialFormData: WorkOrderFormData = {
  title: "",
  description: "",
  customer: "",
  asset: "",
  assignedTechnician: "",
  serviceType: "maintenance",
  priority: "medium",
  scheduledDate: "",
  dueDate: "",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getReferenceId = (value: IdReference): string => {
  if (typeof value === "string") {
    return value;
  }

  return value?._id ?? "";
};

const formatDate = (
  value?: string | Date | null
): string => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

const WorkOrderFormDialog = ({
  open,
  workOrderId,
  onClose,
  onSuccess,
}: WorkOrderFormDialogProps) => {
  const isEditMode = Boolean(workOrderId);
      const theme = useTheme();
const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // ----------------------------------------------
  // STATE
  // ----------------------------------------------

  const [formData, setFormData] =
    useState<WorkOrderFormData>(initialFormData);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

const [fieldErrors, setFieldErrors] = useState<
  Record<string, string>
>({});

  const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const validateForm = () => {
  const errors: Record<string, string> = {};

  if (!formData.title.trim()) {
    errors.title = "Title is required";
  } else if (formData.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  }

  if (!formData.customer) {
    errors.customer = "Please select a customer";
  }

  if (!formData.asset) {
    errors.asset = "Please select an asset";
  }

  if (
    formData.scheduledDate &&
    formData.dueDate &&
    formData.dueDate < formData.scheduledDate
  ) {
    errors.dueDate = "Due date cannot be earlier than scheduled date";
  }

  setFieldErrors(errors);
  return Object.keys(errors).length === 0;
};

  // ----------------------------------------------
  // LOAD FORM DATA
  // ----------------------------------------------


useEffect(() => {
  if (!open) return;

  let active = true;

  const loadFormData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        customerData,
        assetData,
        technicianData,
        workOrderData,
      ] = await Promise.all([
        customerService.getCustomers(),
        assetService.getAssets(),
        userService.getTechnicians(),
        workOrderId
          ? workOrderService.getWorkOrderById(workOrderId)
          : Promise.resolve(null),
      ]);

      if (!active) return;

      setCustomers(customerData);
      setAssets(assetData);
      setTechnicians(technicianData);

      if (workOrderData) {
        // EDIT MODE: Load existing work order values
        setFormData({
          title: workOrderData.title ?? "",
          description: workOrderData.description ?? "",

          customer: getReferenceId(
            workOrderData.customer as IdReference
          ),

          asset: getReferenceId(
            workOrderData.asset as IdReference
          ),

          assignedTechnician: getReferenceId(
            workOrderData.assignedTechnician as IdReference
          ),

          serviceType: workOrderData.serviceType,
          priority: workOrderData.priority,

          scheduledDate: formatDate(
            workOrderData.scheduledDate
          ),

          dueDate: formatDate(
            workOrderData.dueDate
          ),
        });
      } else {
        // CREATE MODE: Select first available options
        const firstCustomer = customerData.find(
          (customer) => customer.isActive
        );

        const firstAsset = assetData.find(
          (asset) =>
            asset.status === "active" &&
            getReferenceId(asset.customer as IdReference) ===
              (firstCustomer?._id ?? "")
        );

        const firstTechnician = technicianData.find(
          (user) => user.isActive
        );

        setFormData({
          ...initialFormData,

          customer: firstCustomer?._id ?? "",
          asset: firstAsset?._id ?? "",
          assignedTechnician: firstTechnician?._id ?? "",

          serviceType: "installation",
          priority: "low",
          scheduledDate: getTodayDate(),
          dueDate: getTodayDate(),
        });
      }
    } catch (err: unknown) {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load work order form data."
      );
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
}, [open, workOrderId]);


  // ----------------------------------------------
  // HANDLE FORM CHANGE
  // ----------------------------------------------
const handleChange = (
  field: keyof WorkOrderFormData,
  value: string
) => {
  if (field === "customer") {
    const firstAsset = assets.find(
      (asset) =>
        asset.status === "active" &&
        getReferenceId(asset.customer as IdReference) === value
    );

    setFormData((prev) => ({
      ...prev,
      customer: value,
      asset: firstAsset?._id ?? "",
    }));
  } else {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  setFieldErrors((prev) => ({
    ...prev,
    [field]: "",
    ...(field === "customer" ? { asset: "" } : {}),
  }));
};

  // ----------------------------------------------
  // FILTER CUSTOMERS
  // ----------------------------------------------

  const availableCustomers = customers.filter(
    (customer) =>
      customer.isActive ||
      customer._id === formData.customer
  );

  // ----------------------------------------------
  // FILTER ASSETS
  // ----------------------------------------------

  const filteredAssets = assets.filter((asset) => {
    const assetCustomerId = getReferenceId(
      asset.customer as IdReference
    );

    return (
      assetCustomerId === formData.customer &&
      (asset.status === "active" ||
        asset._id === formData.asset)
    );
  });

  // ----------------------------------------------
  // FILTER TECHNICIANS
  // ----------------------------------------------

  const availableTechnicians = technicians.filter(
    (technician) =>
      technician.isActive ||
      technician._id === formData.assignedTechnician
  );

  // ----------------------------------------------
  // CLOSE DRAWER
  // ----------------------------------------------

  const handleClose = () => {
    if (submitting) return;

    setFormData(initialFormData);
    setError("");
    onClose();
  };

  // ----------------------------------------------
  // SUBMIT FORM
  // ----------------------------------------------

  const handleSubmit = async () => {
     if (!validateForm()) return;
    setError("");

    if (!formData.title.trim()) {
      setError("Work order title is required.");
      return;
    }

    if (formData.title.trim().length < 3) {
      setError(
        "Work order title must contain at least 3 characters."
      );
      return;
    }

    if (!formData.customer) {
      setError("Please select a customer.");
      return;
    }

    if (!formData.asset) {
      setError("Please select an asset.");
      return;
    }

    if (
      formData.scheduledDate &&
      formData.dueDate &&
      formData.dueDate < formData.scheduledDate
    ) {
      setError(
        "Due date cannot be earlier than scheduled date."
      );
      return;
    }

    const payload: Partial<WorkOrder> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      customer: formData.customer,
      asset: formData.asset,
      serviceType: formData.serviceType,
      priority: formData.priority,

      ...(formData.assignedTechnician
        ? {
            assignedTechnician:
              formData.assignedTechnician,
          }
        : {}),

      ...(formData.scheduledDate
        ? {
            scheduledDate: formData.scheduledDate,
          }
        : {}),

      ...(formData.dueDate
        ? {
            dueDate: formData.dueDate,
          }
        : {}),
    };

    try {
      setSubmitting(true);

      if (workOrderId) {
        await workOrderService.updateWorkOrder(
          workOrderId,
          payload
        );
      } else {
        await workOrderService.createWorkOrder(
          payload
        );
      }

      onSuccess(
  workOrderId
    ? "Work order updated successfully."
    : "Work order created successfully."
);

handleClose();
      handleClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to ${
              isEditMode ? "update" : "create"
            } work order.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------
  // COMMON FIELD PROPS
  // ----------------------------------------------

  const fieldProps = {
    fullWidth: true,
    size: "small" as const,
    className: "form-input",
  };

  // ----------------------------------------------
  // JSX
  // ----------------------------------------------

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
     slotProps={{
  paper: {
    sx: {
      width: { xs: "100%", sm: 420, md: 460 },
      maxWidth: "100%",
      height: "100dvh",
      maxHeight: "100dvh",
      top: 0,
      bottom: 0,
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      boxSizing: "border-box",
      bgcolor: "#F8FAFC",
    },
  },
}}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          minHeight: 0,
        }}
      >
        {/* HEADER */}

        <Box
          sx={{
            flexShrink: 0,
            px: 2,
            py: 1.75,
            bgcolor: "#FFFFFF",
            borderBottom: "1px solid #E8ECF2",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: "rgba(11, 115, 219, 0.12)",
                color: "#0B73DB",
              }}
            >
              <AddOutlined sx={{ fontSize: 19 }} />
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#18233D",
                }}
              >
                {isEditMode
                  ? "Edit Work Order"
                  : "Create Work Order"}
              </Typography>

              <Typography
                sx={{
                  fontSize: 11,
                  color: "#929CAF",
                  mt: 0.2,
                }}
              >
                {isEditMode
                  ? "Update work order information"
                  : "Create and assign a new service work order"}
              </Typography>
            </Box>

            <IconButton
              onClick={handleClose}
              disabled={submitting}
              size="small"
              sx={{ color: "#64748B" }}
            >
              <CloseOutlined fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* SCROLLABLE FORM CONTENT */}

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            px: 2,
            py: 2,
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
              sx={{
                mb: 2,
                borderRadius: 1.5,
                fontSize: 12,
              }}
            >
              {error}
            </Alert>
          )}

          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 220,
              }}
            >
              <CircularProgress size={28} />
            </Box>
          ) : (
            <Stack spacing={isMobile? 1:2}>
              {/* WORK ORDER INFORMATION */}

              <Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#18233D",
                    mb:isMobile? 1.5:2.5,
                  }}
                >
                  Work Order Information
                </Typography>

                <Stack spacing={isMobile?1.4:2}>
                  <TextField
                    {...fieldProps}
                    label="Work Order Title"
                    name="title"
                    value={formData.title}
                    onChange={(event) =>
                      handleChange(
                        "title",
                        event.target.value
                      )
                    }
                      multiline
                    rows={2}
                    required
                    placeholder="Enter work order title"
                    error={Boolean(fieldErrors.title)}
helperText={fieldErrors.title}
                  />

                  <TextField
                    {...fieldProps}
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={(event) =>
                      handleChange(
                        "description",
                        event.target.value
                      )
                    }
                    multiline
                    rows={isMobile? 4:5}
                    placeholder="Describe the work to be performed"
                  />

                  <TextField
                    {...fieldProps}
                    select
                    label="Customer"
                    name="customer"
                    value={formData.customer}
                    onChange={(event) =>
                      handleChange(
                        "customer",
                        event.target.value
                      )
                    }
                    required
                    error={Boolean(fieldErrors.customer)}
helperText={fieldErrors.customer}
                  >
                    <MenuItem value="" disabled>
                      Select Customer
                    </MenuItem>

                    {availableCustomers.map((customer) => (
                      <MenuItem
                        key={customer._id}
                        value={customer._id}
                      >
                        {customer.companyName
                          ? `${customer.customerName} - ${customer.companyName}`
                          : customer.customerName}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    {...fieldProps}
                    select
                    label="Asset"
                    name="asset"
                    value={formData.asset}
                    onChange={(event) =>
                      handleChange(
                        "asset",
                        event.target.value
                      )
                    }
                    required
                    disabled={!formData.customer}
                    error={Boolean(fieldErrors.asset)}
helperText={fieldErrors.asset}
                  >
                    <MenuItem value="" disabled>
                      Select Asset
                    </MenuItem>

                    {filteredAssets.map((asset) => (
                      <MenuItem
                        key={asset._id}
                        value={asset._id}
                      >
                        {asset.assetName} ({asset.assetCode})
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
              </Box>

              <Divider sx={{ borderColor: "#E5EAF1" }} />

              {/* ASSIGNMENT & SCHEDULING */}

              <Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#18233D",
                    mb: isMobile?1.5:2.5
                  }}
                >
                  Assignment & Scheduling
                </Typography>

                <Stack spacing={isMobile?1.4:2}>
                  <TextField
                    {...fieldProps}
                    select
                    label="Service Type"
                    name="serviceType"
                    value={formData.serviceType}
                    onChange={(event) =>
                      handleChange(
                        "serviceType",
                        event.target.value
                      )
                    }
                    required
                  >
                    <MenuItem value="installation">
                      Installation
                    </MenuItem>

                    <MenuItem value="maintenance">
                      Maintenance
                    </MenuItem>

                    <MenuItem value="repair">
                      Repair
                    </MenuItem>

                    <MenuItem value="inspection">
                      Inspection
                    </MenuItem>
                  </TextField>

                  <TextField
                    {...fieldProps}
                    select
                    label="Priority"
                    name="priority"
                    value={formData.priority}
                    onChange={(event) =>
                      handleChange(
                        "priority",
                        event.target.value
                      )
                    }
                  >
                    <MenuItem value="low">
                      Low
                    </MenuItem>

                    <MenuItem value="medium">
                      Medium
                    </MenuItem>

                    <MenuItem value="high">
                      High
                    </MenuItem>

                    <MenuItem value="urgent">
                      Urgent
                    </MenuItem>
                  </TextField>

                  <TextField
                    {...fieldProps}
                    select
                    label="Assigned Technician"
                    name="assignedTechnician"
                    value={formData.assignedTechnician}
                    onChange={(event) =>
                      handleChange(
                        "assignedTechnician",
                        event.target.value
                      )
                    }
                  >
                    <MenuItem
                      value=""
                      disabled={isEditMode}
                    >
                      Unassigned
                    </MenuItem>

                    {availableTechnicians.map(
                      (technician) => (
                        <MenuItem
                          key={technician._id}
                          value={technician._id}
                        >
                          {technician.name}
                        </MenuItem>
                      )
                    )}
                  </TextField>

                 <Grid container spacing={1.5}>
  <Grid size={{ xs: 6 }}>
    <TextField
      {...fieldProps}
      type="date"
      label="Scheduled Date"
      name="scheduledDate"
      value={formData.scheduledDate}
      onChange={(event) =>
        handleChange("scheduledDate", event.target.value)
      }
      slotProps={{
        inputLabel: { shrink: true },
      }}
    />
  </Grid>

  <Grid size={{ xs: 6 }}>
    <TextField
      {...fieldProps}
      type="date"
      label="Due Date"
      name="dueDate"
      value={formData.dueDate}
      onChange={(event) =>
        handleChange("dueDate", event.target.value)
      }
      slotProps={{
        inputLabel: { shrink: true },
      }}
      error={Boolean(fieldErrors.dueDate)}
helperText={fieldErrors.dueDate}
    />
  </Grid>
</Grid>
                </Stack>
              </Box>
            </Stack>
          )}
        </Box>

        {/* FIXED FOOTER */}

        <Box
          sx={{
            flexShrink: 0,
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1,
            px: 2,
            py: 1.5,
            bgcolor: "#FFFFFF",
            borderTop: "1px solid #E8ECF2",
          }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            disabled={submitting}
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 600,
              borderRadius: 1.5,
              borderColor: "#C7D2E2",
              color: "#64748B",
              px: 2,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => void handleSubmit()}
            disabled={loading || submitting}
            startIcon={
              submitting ? (
                <CircularProgress
                  size={14}
                  color="inherit"
                />
              ) : null
            }
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 600,
              borderRadius: 1.5,
              bgcolor: "#4F46E5",
              px: 2,
              "&:hover": {
                bgcolor: "#4338CA",
              },
            }}
          >
            {submitting
              ? "Saving..."
              :"Save"}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default WorkOrderFormDialog;
