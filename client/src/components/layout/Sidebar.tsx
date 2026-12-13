
import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
} from "@mui/material";
import {
    DashboardRounded,
    AssignmentRounded,
    Inventory2Rounded,
    BusinessRounded,
    PeopleAltRounded,
    BarChartRounded,
    SettingsRounded,
    AutoAwesomeRounded,
    AssignmentOutlined
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import type { UserRole } from "../../types/auth.types";
import type { ReactNode } from "react";

interface SidebarProps {
    role: UserRole;
    mobileOpen: boolean;
    onClose: () => void;
}

interface NavigationItem {
    label: string;
    icon: ReactNode;
    path?: string;
    enabled: boolean;
}

const navigationByRole: Record<UserRole, NavigationItem[]> = {
    admin: [
        {
            label: "Dashboard",
            icon: <DashboardRounded />,
            path: "/admin/dashboard",
            enabled: true,
        },
        {
            label: "Work Orders",
            icon: <AssignmentRounded />,
            path: "/admin/work-orders",
            enabled: true,
        },
        {
            label: "Assets",
            icon: <Inventory2Rounded />,
            path: "/admin/assets",
            enabled: true,
        },
        {
            label: "Customers",
            icon: <BusinessRounded />,
            path: "/admin/customers",
            enabled: true,
        },
        {
            label: "Technician Management",
            icon: <PeopleAltRounded />,
            path: "/admin/technicians",
            enabled: true,
        },
        {
            label: "Reports & Analytics",
            icon: <BarChartRounded />,
            enabled: false,
        },
        {
            label: "Settings",
            icon: <SettingsRounded />,
            enabled: false,
        },
    ],
    manager: [
        {
            label: "Dashboard",
            icon: <DashboardRounded />,
            path: "/manager/dashboard",
            enabled: true,
        },
        {
            label: "Work Orders",
            icon: <AssignmentRounded />,
            path: "/manager/work-orders",
            enabled: true,
        },
        {
            label: "Assets",
            icon: <Inventory2Rounded />,
            path: "/manager/assets",
            enabled: true,
        },
        {
            label: "Customers",
            icon: <BusinessRounded />,
            enabled: false,
        },
        {
            label: "Technicians",
            icon: <PeopleAltRounded />,
            path: "/manager/technicians",
            enabled: true,
        },
    ],
    technician: [
        {
            label: "Dashboard",
            icon: <DashboardRounded />,
            path: "/technician/dashboard",
            enabled: true,
        },
        {
            label: "My Work Orders",
            path: "/technician/work-orders",
            icon: <AssignmentOutlined />,
            enabled: true
        },
        {
            label: "Assets",
            icon: <Inventory2Rounded />,
            path: "/technician/assets",
            enabled: true,
        },
    ],
};

function Sidebar({ role, mobileOpen, onClose }: SidebarProps) {
    const location = useLocation();
    const navigate = useNavigate();

    console.log("Sidebar received role:", role);
    console.log("Available navigation:", navigationByRole);
    console.log("Selected menu items:", navigationByRole[role]);

    const items = navigationByRole[role] ?? [];

    const sidebarContent = (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                bgcolor: "#10182D",
                color: "#FFFFFF",
            }}
        >
            {/* Brand */}
            <Box
                sx={{
                    px: 3,
                    py: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                }}
            >
                <Box
                    sx={{
                        width: 42,
                        height: 42,
                        borderRadius: "13px",
                        display: "grid",
                        placeItems: "center",
                        background: "linear-gradient(135deg, #7667F5, #24B9D8)",
                        boxShadow: "0 6px 20px rgba(99, 86, 232, 0.35)",
                    }}
                >
                    <AutoAwesomeRounded sx={{ color: "#fff", fontSize: 25 }} />
                </Box>

                <Box>
                    <Typography
                        sx={{ fontWeight: 800, fontSize: 19, letterSpacing: 0.3 }}>
                        OpsPilot
                    </Typography>
                    <Typography
                        sx={{ fontSize: 10, mt: 1, color: '#91A0BC', fontWeight: 700, letterSpacing: 2 }}
                    >
                        AI OPERATIONS
                    </Typography>
                </Box>
            </Box>

            <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />

            {/* Navigation */}
            <Box sx={{ px: 2, pt: 3, flex: 1 }}>
                <Typography
                    sx={{
                        px: 1.5,
                        mb: 1.5,
                        color: "#71809D",
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: 1.5,
                    }}
                >
                    WORKSPACE
                </Typography>

                <List disablePadding>
                    {items.map((item) => (
                        <ListItemButton
                            key={item.label}
                            disabled={!item.enabled}
                            selected={location.pathname === item.path}
                            onClick={() => {
                                if (item.path) {
                                    navigate(item.path);
                                    onClose();
                                }
                            }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
                </List>
            </Box>

            {/* Bottom information */}
            <Box
                sx={{
                    mx: 2,
                    mb: 2.5,
                    p: 2,
                    borderRadius: "14px",
                    bgcolor: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.07)",
                }}
            >
                <Typography
                    sx={{ fontSize: 12, fontWeight: 700 }}>
                    OpsPilot AI
                </Typography>
                <Typography
                    sx={{ fontSize: 10, mt: 0.5, color: '#91A0BC' }}>
                    Operations made smarter.
                </Typography>
                <Typography sx={{ fontSize: 9, mt: 1, color: '#65748F' }}>
                    Portfolio Edition
                </Typography>
            </Box>
        </Box>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: "none", md: "block" },
                    width: 270,
                    flexShrink: 0,
                    "& .MuiDrawer-paper": {
                        width: 270,
                        boxSizing: "border-box",
                        border: "none",
                    },
                }}
                open
            >
                {sidebarContent}
            </Drawer>

            {/* Mobile sidebar */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": {
                        width: 270,
                        border: "none",
                    },
                }}
            >
                {sidebarContent}
            </Drawer>
        </>
    );
}

export default Sidebar;
