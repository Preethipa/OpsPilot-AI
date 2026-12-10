
import {
    Avatar,
    Box,
    LinearProgress,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import EngineeringRounded from "@mui/icons-material/EngineeringRounded";

import type { TechnicianWorkload as TechnicianWorkloadType } from "../../types/dashboard.types";

interface TechnicianWorkloadProps {
    data: TechnicianWorkloadType[];
}

function TechnicianWorkload({ data }: TechnicianWorkloadProps) {
    const maxWorkOrders = Math.max(
        ...data.map((technician) => technician.activeWorkOrders),
        1
    );

    if (data.length === 0) {
        return (
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    border: "1px solid #E8ECF3",
                    borderRadius: 2,
                }}
            >
                <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
                    Technician Workload
                </Typography>
                <Typography sx={{ fontSize: 11, color: "#929CAF", mt: 1 }}>
                    No active technicians available.
                </Typography>
            </Paper>
        );
    }

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2,
                border: "1px solid #E8ECF3",
                borderRadius: 2,
                height: "100%",
            }}
        >
            <Box sx={{ mb: 1.8 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#172033" }}>
                    Technician Workload
                </Typography>
                <Typography sx={{ fontSize: 10, color: "#929CAF", mt: 0.2 }}>
                    Active work orders assigned to each technician
                </Typography>
            </Box>

            <Box sx={{
                height: 130,
                overflowY: "auto",
                overflowX: "hidden",
                pr: 0.8,
            }}>
                <Stack spacing={1.8}>
                    {[...data]
                        .sort((a, b) => b.activeWorkOrders - a.activeWorkOrders)
                        .map((technician) => {
                            const percentage =
                                (technician.activeWorkOrders / maxWorkOrders) * 100;

                            return (
                                <Box key={technician.technicianId}>
                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 0.2,
                                            mb: 0.7,
                                        }}
                                    >
                                        <Stack
                                            direction="row"
                                            sx={{ alignItems: "center", gap: 1, minWidth: 0 }}
                                        >
                                            <Avatar
                                                sx={{
                                                    width: 20,
                                                    height: 20,
                                                    bgcolor: "#EEF0FF",
                                                    color: "#7567F5",
                                                }}
                                            >
                                                <EngineeringRounded sx={{ fontSize: 17 }} />
                                            </Avatar>

                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    color: "#253047",
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {technician.technicianName}
                                            </Typography>
                                        </Stack>

                                        <Typography
                                            sx={{
                                                fontSize: 11,
                                                fontWeight: 800,
                                                color: "#172033",
                                                flexShrink: 0,
                                            }}
                                        >
                                            {technician.activeWorkOrders}{" "}
                                            <Box
                                                component="span"
                                                sx={{ color: "#929CAF", fontWeight: 500 }}
                                            >
                                                {technician.activeWorkOrders === 1 ? "Order" : "Orders"}
                                            </Box>
                                        </Typography>
                                    </Stack>

                                    <LinearProgress
                                        variant="determinate"
                                        value={percentage}
                                        sx={{
                                            height: 6,
                                            borderRadius: 5,
                                            bgcolor: "#EEF0F6",
                                            "& .MuiLinearProgress-bar": {
                                                borderRadius: 5,
                                                bgcolor:
                                                    technician.activeWorkOrders >= 5
                                                        ? "#E99A27"
                                                        : "#7567F5",
                                            },
                                        }}
                                    />
                                </Box>
                            );
                        })}
                </Stack>
            </Box>

        </Paper>
    );
}

export default TechnicianWorkload;
