
import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 5, textAlign: "center" }}>
      <Typography variant="h3" sx={{fontWeight:700}}>
        403
      </Typography>

      <Typography variant="h5" sx={{ mt: 2 }}>
        Access Denied
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        You don't have permission to access this page.
      </Typography>

      <Button
        variant="contained"
        sx={{ mt: 3 }}
        onClick={() => navigate(-1)}
      >
        Go Back
      </Button>
    </Box>
  );
}

export default Unauthorized;
