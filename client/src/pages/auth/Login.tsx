
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
    Box,
    Button,
    Card,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
    Alert,
    CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import ArrowForward from "@mui/icons-material/ArrowForward";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { loginThunk } from "../../store/thunks/authThunk";
import { clearAuthError } from "../../store/slices/authSlice";

import "./Login.css";

function Login() {
    const dispatch = useAppDispatch();
const navigate = useNavigate();
    const { loading, error } = useAppSelector(
        (state) => state.auth
    );

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  dispatch(clearAuthError());

  try {
    const response = await dispatch(
      loginThunk({ email, password })
    ).unwrap();

    switch (response.user.role) {
      case "admin":
        navigate("/admin/dashboard", { replace: true });
        break;

      case "manager":
        navigate("/manager/dashboard", { replace: true });
        break;

      case "technician":
        navigate("/technician/dashboard", { replace: true });
        break;
    }
  } catch {
    // Redux stores and displays the login error.
  }
};

    return (
        <Box className="login-page">

            {/* Animated background */}
            <div className="background-orb orb-one" />
            <div className="background-orb orb-two" />
            <div className="background-grid" />

            <Box className="login-container">

                {/* Left branding section */}
                <Box className="login-brand">
                    <Box className="brand-logo">
                        <AutoAwesome />
                    </Box>

                    <Typography className="brand-name">
                        OpsPilot<span> AI</span>
                    </Typography>

                    <Box className="brand-content">
                        <Typography className="brand-eyebrow">
                            INTELLIGENT OPERATIONS PLATFORM
                        </Typography>

                        <Typography className="brand-heading">
                            Take control.
                            <br />
                            <span>Move forward.</span>
                        </Typography>

                        <Typography className="brand-description">
                            Manage assets, streamline workflows and empower
                            your team with one intelligent operations platform.
                        </Typography>

                        <Box className="brand-features">
                            <div>
                                <span className="feature-dot blue-dot" />
                                Smart Work Order Management
                            </div>

                            <div>
                                <span className="feature-dot purple-dot" />
                                Real-time Operational Insights
                            </div>

                            <div>
                                <span className="feature-dot cyan-dot" />
                                Intelligent Team Collaboration
                            </div>
                        </Box>
                    </Box>

                    <Typography className="brand-footer">
                        Simplify operations. Amplify productivity.
                    </Typography>
                </Box>

                {/* Right login section */}
                <Box className="login-form-section">
                    <motion.div
                        className="login-card-wrapper"
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <Card className="login-card" elevation={0}>

                            <Box className="mobile-brand-icon">
                                <AutoAwesome />
                            </Box>

                            <Typography className="welcome-label">
                                WELCOME BACK
                            </Typography>

                            <Typography className="login-title">
                                Sign in to your account
                            </Typography>

                            <Typography className="login-subtitle">
                                Enter your credentials to access your workspace.
                            </Typography>

                            {error && (
                                <Alert severity="error" sx={{ mt: 2 }}>
                                    {error}
                                </Alert>
                            )}

                            <Box
                                component="form"
                                onSubmit={handleSubmit}
                                className="login-form"
                            >
                                <Typography className="field-label">
                                    Email address
                                </Typography>

                                <TextField
                                    fullWidth
                                    required
                                    type="email"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    autoComplete="username"
                                    className="login-input"
                                />

                                <Box className="password-label-row">
                                    <Typography className="field-label">
                                        Password
                                    </Typography>
                                </Box>


                                <TextField
                                    fullWidth
                                    required
                                    placeholder="Enter your password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    autoComplete="current-password"
                                    className="login-input"
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        edge="end"
                                                        aria-label="Toggle password visibility"
                                                    >
                                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />


                                <Button
                                    type="submit"
                                    fullWidth
                                    disabled={loading}
                                    className="login-button"
                                    endIcon={
                                        !loading ? <ArrowForward /> : undefined
                                    }
                                >
                                    {loading ? (
                                        <CircularProgress size={23} color="inherit" />
                                    ) : (
                                        "Sign In"
                                    )}
                                </Button>
                            </Box>

                            <Box className="security-note">
                                <ShieldOutlined />
                                <Typography>
                                    Secure access to your workspace
                                </Typography>
                            </Box>

                        </Card>
                    </motion.div>

                    <Typography className="copyright">
                        © 2026 OpsPilot AI. All rights reserved.
                    </Typography>
                </Box>

            </Box>
        </Box>
    );
}

export default Login;
