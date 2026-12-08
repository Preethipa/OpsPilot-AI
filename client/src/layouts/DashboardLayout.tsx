
import { useState } from "react";
import type { ReactNode } from "react";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useAppSelector } from "../store/hooks";

interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardLayout({ children }: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return null;
  }

  console.log("Logged-in user:", user);
console.log("Logged-in role:", user?.role);
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F5F7FC",
      }}
    >
      <Sidebar
        role={user.role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Topbar onMenuClick={() => setMobileOpen(true)} />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          style={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            component="main"
            sx={{
              p:2,
              width: "100%",
              maxWidth: 1600,
              mx: "auto",
            }}
          >
            {children}
          </Box>
        </motion.div>
      </Box>
    </Box>
  );
}

export default DashboardLayout;
