
import { Box, Typography } from "@mui/material";
import { useAppSelector } from "../../store/hooks";
import LogoutButton from "../auth/LogoutButton";
import DashboardLayout from "../../layouts/DashboardLayout";

function TechnicianDashboard() {
    const { user } = useAppSelector((state) => state.auth);

    return (
        <DashboardLayout>
            <Box sx={{ p: 4 }}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                    }}
                >
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Technician Dashboard
                    </Typography>

                    <LogoutButton />
                </Box>

                <Typography sx={{ mt: 2 }}>
                    Welcome, {user?.name}!
                </Typography>
            </Box>
        </DashboardLayout>
    );
}

export default TechnicianDashboard;
