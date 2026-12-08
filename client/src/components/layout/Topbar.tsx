
import { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  Divider,
  Tooltip,
} from "@mui/material";
import {
  MenuRounded,
  NotificationsNoneRounded,
  KeyboardArrowDownRounded,
  LogoutRounded,
  AccountCircleOutlined,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout } from "../../store/slices/authSlice";

interface TopbarProps {
  onMenuClick: () => void;
}

function Topbar({ onMenuClick }: TopbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);

  const [profileAnchor, setProfileAnchor] =
    useState<HTMLElement | null>(null);

  const [notificationAnchor, setNotificationAnchor] =
    useState<HTMLElement | null>(null);

  const pageTitle = location.pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Dashboard";

  const handleLogout = () => {
    setProfileAnchor(null);
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255,255,255,0.92)",
        color: "#17213A",
        borderBottom: "1px solid #E9ECF4",
        backdropFilter: "blur(14px)",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "76px !important",
          px: { xs: 2, md: 3.5 },
          gap: 2,
        }}
      >
        <IconButton
          onClick={onMenuClick}
          sx={{
            display: { xs: "inline-flex", md: "none" },
            color: "#34405C",
          }}
        >
          <MenuRounded />
        </IconButton>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
          sx={{fontSize:{ xs: 17, md: 20 }, fontWeight:800}}
            noWrap
          >
            {pageTitle}
          </Typography>
          <Typography
            sx={{fontSize:11, color:"#8791A6", display: { xs: "none", sm: "block" } }}
          >
            Welcome to your operations workspace
          </Typography>
        </Box>

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton
            onClick={(event) =>
              setNotificationAnchor(event.currentTarget)
            }
            sx={{
              width: 42,
              height: 42,
              bgcolor: "#F4F5FB",
              color: "#66718A",
            }}
          >
            <NotificationsNoneRounded />
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={notificationAnchor}
          open={Boolean(notificationAnchor)}
          onClose={() => setNotificationAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                mt: 1.5,
                width: 250,
                borderRadius: 3,
                p: 1,
              },
            },
          }}
        >
          <MenuItem disabled>
            <Typography sx={{fontSize:13}}>
              You're all caught up!
            </Typography>
          </MenuItem>
        </Menu>

        <Divider
          orientation="vertical"
          flexItem
          sx={{ my: 2, borderColor: "#E9ECF4" }}
        />

        {/* Profile */}
        <Box
          onClick={(event) => setProfileAnchor(event.currentTarget)}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.2,
            cursor: "pointer",
            borderRadius: 2,
            p: 0.5,
            "&:hover": { bgcolor: "#F7F8FC" },
          }}
        >
          <Avatar
            sx={{
              width: 38,
              height: 38,
              fontSize: 13,
              fontWeight: 800,
              background:
                "linear-gradient(135deg, #7667F5, #24B9D8)",
            }}
          >
            {initials || <AccountCircleOutlined />}
          </Avatar>

          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography
            sx={{fontSize:12, fontWeight:800}}>
              {user?.name || "User"}
            </Typography>
            <Typography
              sx={{fontSize:10 ,color:"#8791A6",textTransform: "capitalize" }}
            >
              {user?.role || "Member"}
            </Typography>
          </Box>

          <KeyboardArrowDownRounded
            sx={{ color: "#8791A6", display: { xs: "none", sm: "block" } }}
          />
        </Box>

        <Menu
          anchorEl={profileAnchor}
          open={Boolean(profileAnchor)}
          onClose={() => setProfileAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                mt: 1.5,
                minWidth: 190,
                borderRadius: 3,
                p: 0.5,
              },
            },
          }}
        >
          <MenuItem disabled>
            <Typography sx={{fontSize:12}}>
              {user?.email || "Account"}
            </Typography>
          </MenuItem>

          <Divider sx={{ my: 0.5 }} />

          <MenuItem onClick={handleLogout} sx={{ color: "#D14343" }}>
            <LogoutRounded sx={{ mr: 1.5, fontSize: 19 }} />
            <Typography sx={{fontSize:13, fontWeight:600}}>
              Logout
            </Typography>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default Topbar;
