
import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";

import { useAppDispatch } from "../../store/hooks";
import { logout } from "../../store/slices/authSlice";

function LogoutButton() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <Button
      variant="outlined"
      color="error"
      startIcon={<LogoutIcon />}
      onClick={handleLogout}
      sx={{
        borderRadius: 2,
        textTransform: "none",
        fontWeight: 600,
      }}
    >
      Logout
    </Button>
  );
}

export default LogoutButton;
