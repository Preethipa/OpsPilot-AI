
import { useEffect, useRef } from "react";
import { Box, CircularProgress } from "@mui/material";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { checkAuthThunk } from "../../store/thunks/checkAuthThunk";

interface AuthInitializerProps {
  children: React.ReactNode;
}

function AuthInitializer({ children }: AuthInitializerProps) {
  const dispatch = useAppDispatch();

  const initialized = useAppSelector(
    (state) => state.auth.initialized
  );

  const started = useRef(false);

useEffect(() => {
  if (!started.current && !initialized) {
    started.current = true;
    dispatch(checkAuthThunk());
  }
}, [dispatch, initialized]);

  if (!initialized) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          bgcolor: "#080e20",
        }}
      >
        <CircularProgress sx={{ color: "#8175ff" }} />
      </Box>
    );
  }

  return <>{children}</>;
}

export default AuthInitializer;
