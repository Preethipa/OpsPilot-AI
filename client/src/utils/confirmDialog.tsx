
import { useState } from "react";
import { confirmAlert } from "react-confirm-alert";
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";

import "react-confirm-alert/src/react-confirm-alert.css";

interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmText: string;
  confirmColor?: string;
  onConfirm: () => void | Promise<void>;
}

export const showConfirmDialog = ({
  title,
  message,
  confirmText,
  confirmColor = "#dc2626",
  onConfirm,
}: ConfirmDialogOptions) => {
  confirmAlert({
    customUI: ({ onClose }) => {
      const ConfirmContent = () => {
        const [submitting, setSubmitting] = useState(false);

        const handleConfirm = async () => {
          if (submitting) return;

          try {
            setSubmitting(true);
            await onConfirm();
            onClose();
          } catch {
            setSubmitting(false);
          }
        };

        return (
          <Box
            sx={{
              width: "100%",
              maxWidth: 440,
              bgcolor: "#ffffff",
              borderRadius: 3,
              p: 3,
              boxShadow: "0 20px 60px rgba(15, 23, 42, 0.18)",
            }}
          >
            <Typography sx={{ fontSize: 20, fontWeight: 700, color: "#172033", mb: 1.2 }}>
              {title}
            </Typography>

            <Typography sx={{ fontSize: 13, lineHeight: 1.7, color: "#64748b", mb: 3 }}>
              {message}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{ justifyContent: "flex-end", alignItems: "center" }}
            >
              <Button
                variant="outlined"
                disabled={submitting}
                onClick={onClose}
                sx={{
                  minWidth: 100,
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#475569",
                  borderColor: "#e2e8f0",
                  borderRadius: 1.5,
                  "&:hover": {
                    bgcolor: "#f8fafc",
                    borderColor: "#cbd5e1",
                  },
                }}
              >
                Go Back
              </Button>

              <Button
                variant="contained"
                disabled={submitting}
                onClick={() => void handleConfirm()}
                startIcon={
                  submitting ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : null
                }
                sx={{
                  minWidth: 110,
                  textTransform: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  bgcolor: confirmColor,
                  borderRadius: 1.5,
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: confirmColor,
                    filter: "brightness(0.9)",
                    boxShadow: "none",
                  },
                }}
              >
                {submitting ? "Processing..." : confirmText}
              </Button>
            </Stack>
          </Box>
        );
      };

      return <ConfirmContent />;
    },
  });
};
