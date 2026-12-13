
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {
    CloseRounded,
    PersonAddAlt1Rounded,
    BadgeRounded,
    WorkOutlineRounded,
    NotesRounded,
    PersonRounded,
    EmailRounded,
    PhoneRounded,
    CalendarMonthRounded,
    NumbersRounded,
} from "@mui/icons-material";

import type {
    Technician,
    TechnicianInput,
} from "../../services/userService";

interface TechnicianFormDrawerProps {
    open: boolean;
    technician?: Technician | null;
    saving?: boolean;
    error?: string;
    onClose: () => void;
    onSubmit: (data: TechnicianInput) => void | Promise<void>;
}

interface FormState {
    name: string;
    email: string;
    password: string;
    phone: string;
    employeeId: string;
    specialization: string;
    skills: string;
    experienceYears: string;
    joiningDate: string;
    notes: string;
}

type TechnicianFieldErrors = Partial<
    Record<keyof FormState, string>
>;

const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const initialForm: FormState = {
    name: "",
    email: "",
    password: "",
    phone: "",
    employeeId: "",
    specialization: "",
    skills: "",
    experienceYears: "0",
    joiningDate: getTodayDate(),
    notes: "",
};

const initialFieldErrors: TechnicianFieldErrors = {
    name: "",
    email: "",
    password: "",
    phone: "",
    employeeId: "",
    specialization: "",
    skills: "",
    experienceYears: "",
    joiningDate: "",
    notes: "",
};

const sectionSx = {
    p: 1,
    border: "1px solid #E8EDF3",
    borderRadius: 2,
    backgroundColor: "#fff",
};

const drawerWidth = {
    xs: "100%",
    sm: 400,
    md: 400,
};

const SectionHeading = ({
    icon,
    title,
}: {
    icon: React.ReactNode;
    title: string;
}) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 1.75,
        }}
    >
        <Box sx={{ color: "primary.main", display: "flex" }}>
            {icon}
        </Box>

        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
            {title}
        </Typography>
    </Box>
);

const TechnicianFormDrawer = ({
    open,
    technician,
    saving = false,
    error,
    onClose,
    onSubmit,
}: TechnicianFormDrawerProps) => {
    const isEditing = Boolean(technician);

    const [form, setForm] = useState<FormState>(initialForm);
    const [fieldErrors, setFieldErrors] =
        useState<TechnicianFieldErrors>(initialFieldErrors);

    useEffect(() => {
        if (!open) return;

        if (technician) {
            setForm({
                name: technician.name || "",
                email: technician.email || "",
                password: "",
                phone: technician.phone || "",
                employeeId: technician.employeeId || "",
                specialization: technician.specialization || "",
                skills: Array.isArray(technician.skills)
                    ? technician.skills.join(", ")
                    : technician.skills || "",
                experienceYears: String(
                    technician.experienceYears ?? 0
                ),
                joiningDate: technician.joiningDate
                    ? new Date(technician.joiningDate)
                        .toISOString()
                        .slice(0, 10)
                    : "",
                notes: technician.notes || "",
            });
        } else {
            setForm(initialForm);
        }

        setFieldErrors({ ...initialFieldErrors });
    }, [open, technician]);

    const handleChange = (
        field: keyof FormState,
        value: string
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));

        setFieldErrors((prev) => ({
            ...prev,
            [field]: "",
        }));
    };

    const validateTechnicianForm = (
        data: FormState
    ): TechnicianFieldErrors => {
        const errors: TechnicianFieldErrors = {
            ...initialFieldErrors,
        };

        // Full Name
        if (!data.name.trim()) {
            errors.name = "Technician name is required.";
        } else if (data.name.trim().length < 2) {
            errors.name =
                "Name must contain at least 2 characters.";
        }

        // Email
        if (!data.email.trim()) {
            errors.email = "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                data.email.trim()
            )
        ) {
            errors.email = "Please enter a valid email address.";
        }

        // Password - Create only
        if (!isEditing) {
            if (!data.password.trim()) {
                errors.password = "Password is required.";
            } else if (data.password.trim().length < 8) {
                errors.password =
                    "Password must contain at least 8 characters.";
            }
        }

        // Experience
        const experienceYears = Number(data.experienceYears);

        if (
            data.experienceYears.trim() === "" ||
            !Number.isFinite(experienceYears) ||
            experienceYears < 0 ||
            !Number.isInteger(experienceYears)
        ) {
            errors.experienceYears =
                "Experience must be a valid whole number.";
        }

        return errors;
    };

    const handleClose = () => {
        if (saving) return;

        setFieldErrors({ ...initialFieldErrors });
        onClose();
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (saving) return;

        const errors = validateTechnicianForm(form);

        setFieldErrors(errors);

        if (Object.values(errors).some(Boolean)) {
            return;
        }

        const payload: TechnicianInput = {
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            employeeId: form.employeeId.trim(),
            specialization: form.specialization.trim(),
            skills: form.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean),
            experienceYears: Number(form.experienceYears),
            joiningDate: form.joiningDate,
            notes: form.notes.trim(),
            ...(!isEditing
                ? { password: form.password }
                : {}),
        };

        await onSubmit(payload);
    };

  
const renderField = (
    field: keyof FormState,
    label: string,
    options?: {
        type?: string;
        required?: boolean;
        multiline?: boolean;
        minRows?: number;
        placeholder?: string;
        adornment?: React.ReactNode;
        disabled?: boolean;
        readOnly?: boolean;
        inputProps?: {
            inputMode?: "numeric" | "text";
            pattern?: string;
        };
    }
) => (
    <TextField
        className="form-input"
        label={label}
        type={options?.type || "text"}
        size="small"
        fullWidth
        required={options?.required}
        multiline={options?.multiline}
        minRows={options?.minRows}
        placeholder={options?.placeholder}
        value={form[field]}
        onChange={(event) => {
            const value =
                field === "experienceYears"
                    ? event.target.value.replace(/\D/g, "")
                    : event.target.value;

            handleChange(field, value);
        }}
        error={Boolean(fieldErrors[field])}
        helperText={fieldErrors[field] || ""}
        disabled={options?.disabled || saving}
        slotProps={{
            input: {
                startAdornment: options?.adornment ? (
                    <InputAdornment position="start">
                        {options.adornment}
                    </InputAdornment>
                ) : undefined,
            },
            inputLabel:
                options?.type === "date"
                    ? { shrink: true }
                    : undefined,
            htmlInput: {
                ...options?.inputProps,
                readOnly: options?.readOnly ?? false,
            },
        }}
        sx={{
            "& .MuiOutlinedInput-root": {
                borderRadius: "6px",
                backgroundColor: "#fff",
                fontSize: 13,
            },
            "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#E5E9F0",
            },
            "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#A5B4C8",
            },
            "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#0B73DB",
            },
            "& .MuiInputLabel-root": {
                fontSize: 13,
            },
            "& .MuiInputLabel-root.Mui-focused": {
                color: "#0B73DB",
            },
            "& .MuiFormHelperText-root": {
                marginTop: "2px",
                marginLeft: "6px",
                fontSize: 10,
            },
        }}
    />
);

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={handleClose}
            sx={{
                "& .MuiDrawer-paper": {
                    width: drawerWidth,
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
                    minHeight: 0,
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        px: 2,
                        py: 1.75,
                        bgcolor: "background.paper",
                    }}
                >
                    <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{
                            alignItems: "center",
                            minWidth: 0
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
                            <PersonAddAlt1Rounded
                                sx={{ fontSize: 20 }}
                            />
                        </Avatar>

                        <Box>
                            <Typography
                                sx={{
                                    fontSize: 16,
                                    fontWeight: 700,
                                    color: "#172033",
                                }}
                            >
                                {isEditing
                                    ? "Edit Technician"
                                    : "Add New Technician"}
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "text.secondary",
                                }}
                            >
                                {isEditing
                                    ? "Update technician information"
                                    : "Add a technician to your team"}
                            </Typography>
                        </Box>
                    </Stack>

                    <IconButton
                        onClick={handleClose}
                        disabled={saving}
                        size="small"
                    >
                        <CloseRounded fontSize="small" />
                    </IconButton>
                </Box>

                <Divider />

                {/* Scrollable Form Body */}
                <Box
                    component="form"
                    id="technician-form"
                    noValidate
                    onSubmit={handleSubmit}
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: "auto",
                        p: 2,
                        "&::-webkit-scrollbar": {
                            width: "6px",
                        },
                        "&::-webkit-scrollbar-thumb": {
                            backgroundColor: "#CBD5E1",
                            borderRadius: "10px",
                        },
                        "&::-webkit-scrollbar-track": {
                            backgroundColor: "transparent",
                        },
                    }}
                >
                    <Stack spacing={1}>
                        {error && (
                            <Alert
                                severity="error"
                                sx={{ fontSize: 12 }}
                            >
                                {error}
                            </Alert>
                        )}

                        {/* Basic Information */}
                        <Box sx={sectionSx}>
                            <SectionHeading
                                icon={
                                    <PersonRounded
                                        sx={{ fontSize: 19 }}
                                    />
                                }
                                title="Basic Information"
                            />

                            <Stack spacing={2}>
                                {renderField(
                                    "name",
                                    "Full Name",
                                    {
                                        required: true,
                                        adornment: (
                                            <PersonRounded
                                                sx={{
                                                    fontSize: 17,
                                                    color: "#94A3B8",
                                                }}
                                            />
                                        ),
                                    }
                                )}

                                {renderField(
                                    "email",
                                    "Email Address",
                                    {
                                        type: "email",
                                        required: true,
                                        adornment: (
                                            <EmailRounded
                                                sx={{
                                                    fontSize: 17,
                                                    color: "#94A3B8",
                                                }}
                                            />
                                        ),
                                    }
                                )}

                                {!isEditing &&
                                    renderField(
                                        "password",
                                        "Password",
                                        {
                                            type: "password",
                                            required: true,
                                        }
                                    )}

                                {renderField(
                                    "phone",
                                    "Phone Number",
                                    {
                                        adornment: (
                                            <PhoneRounded
                                                sx={{
                                                    fontSize: 17,
                                                    color: "#94A3B8",
                                                }}
                                            />
                                        ),
                                    }
                                )}

                             {isEditing &&
    renderField("employeeId", "Technician ID", {
          disabled: true,
        adornment: (
            <BadgeRounded
                sx={{
                    fontSize: 17,
                    color: "#94A3B8",
                }}
            />
        ),
    })}
                            </Stack>
                        </Box>

                        {/* Professional Information */}
                        <Box sx={sectionSx}>
                            <SectionHeading
                                icon={
                                    <WorkOutlineRounded
                                        sx={{ fontSize: 19 }}
                                    />
                                }
                                title="Professional Information"
                            />

                            <Stack spacing={2}>
                                {renderField(
                                    "specialization",
                                    "Specialization"
                                )}

                                {renderField(
                                    "skills",
                                    "Skills",
                                    {
                                        placeholder:
                                            "e.g. Electrical, Plumbing, HVAC",
                                    }
                                )}

                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        {renderField(
                                            "experienceYears",
                                            "Experience (Years)",
                                            {
                                                type: "text",
                                                required: true,
                                                adornment: (
                                                    <NumbersRounded
                                                        sx={{
                                                            fontSize: 17,
                                                            color: "#94A3B8",
                                                        }}
                                                    />
                                                ),
                                            }
                                        )}
                                    </Grid>

                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        {renderField(
                                            "joiningDate",
                                            "Joining Date",
                                            {
                                                type: "date",
                                                adornment: (
                                                    <CalendarMonthRounded
                                                        sx={{
                                                            fontSize: 17,
                                                            color: "#94A3B8",
                                                        }}
                                                    />
                                                ),
                                            }
                                        )}
                                    </Grid>
                                </Grid>
                            </Stack>
                        </Box>

                        {/* Additional Information */}
                        <Box sx={sectionSx}>
                            <SectionHeading
                                icon={
                                    <NotesRounded
                                        sx={{ fontSize: 19 }}
                                    />
                                }
                                title="Additional Information"
                            />

                            {renderField("notes", "Notes", {
                                multiline: true,
                                minRows: 5,
                                placeholder:
                                    "Add any additional information about this technician...",
                            })}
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
                        onClick={handleClose}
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
                        type="submit"
                        form="technician-form"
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
                            <CircularProgress
                                size={18}
                                color="inherit"
                            />
                        ) : isEditing ? (
                            "Save Changes"
                        ) : (
                            "Create Technician"
                        )}
                    </Button>
                </Box>
            </Box>
        </Drawer>
    );
};

export default TechnicianFormDrawer;
