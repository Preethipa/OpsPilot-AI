
import { useEffect, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";

import {
  CloseOutlined,
  Inventory2Outlined,
} from "@mui/icons-material";

import assetService from "../../services/assetService";
import type { Asset } from "../../services/assetService";

import AssetStatusChip from "../common/AssetStatusChip";

interface AssetDetailsDrawerProps {
  open: boolean;
  assetId: string | null;
  onClose: () => void;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as {
        response?: { data?: { message?: string } };
      }
    ).response;

    return response?.data?.message || "Unable to load asset details.";
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface DetailItemProps {
  label: string;
  value?: string | number | null;
  span?: boolean;
}

function DetailItem({ label, value, span = false }: DetailItemProps) {
  return (
    <Box sx={{ minWidth: 0, gridColumn: span ? "1 / -1" : "auto" }}>
      <Typography
        sx={{
          fontSize: 10,
          color: "#929CAF",
          fontWeight: 600,
          mb: 0.4,
        }}
      >
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 12,
          color: "#344054",
          fontWeight: 600,
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
          lineHeight: 1.6,
        }}
      >
        {value || "—"}
      </Typography>
    </Box>
  );
}

function AssetDetailsDrawer({
  open,
  assetId,
  onClose,
}: AssetDetailsDrawerProps) {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !assetId) return;

    let active = true;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setAsset(null);

        const response = await assetService.getAssetById(assetId);

        if (active) setAsset(response);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchDetails();

    return () => {
      active = false;
    };
  }, [open, assetId]);

  const renderSection = (
    title: string,
    children: React.ReactNode
  ) => (
    <Box
      sx={{
        bgcolor: "#FFFFFF",
        border: "1px solid #EEF0F6",
        borderRadius: 2,
        p: 1.8,
      }}
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 800,
          color: "#18233D",
          mb: 1.5,
        }}
      >
        {title}
      </Typography>

      {children}
    </Box>
  );

  const customer =
    asset && typeof asset.customer === "object"
      ? asset.customer
      : null;

  const customerName =
    customer?.customerName || "—";

  const companyName =
    customer?.companyName || "—";

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 480, md: 560 },
            height: "100dvh",
            bgcolor: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          },
        },
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          px: 2,
          py: 1.7,
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #EEF0F6",
          display: "flex",
          alignItems: "center",
          gap: 1.3,
          flexShrink: 0,
        }}
      >
        <Avatar
          sx={{
            width: 38,
            height: 38,
            bgcolor: "#EEF2FF",
            color: "#4F46E5",
          }}
        >
          <Inventory2Outlined fontSize="small" />
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 800,
              color: "#18233D",
            }}
          >
            Asset Details
          </Typography>

          <Typography
            sx={{
              fontSize: 10,
              color: "#929CAF",
              mt: 0.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {asset?.assetCode || "Asset information"}
          </Typography>
        </Box>

        {asset && <AssetStatusChip status={asset.status} />}

        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Close asset details"
        >
          <CloseOutlined fontSize="small" />
        </IconButton>
      </Box>

      {/* BODY */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: 1,
          "&::-webkit-scrollbar": { width: 5 },
          "&::-webkit-scrollbar-thumb": {
            bgcolor: "#CBD5E1",
            borderRadius: 5,
          },
        }}
      >
        {loading ? (
          <Box
            sx={{
              minHeight: 250,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress size={28} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ fontSize: 12 }}>
            {error}
          </Alert>
        ) : asset ? (
          <Stack spacing={1}>
            {/* GENERAL INFORMATION */}
            {renderSection(
              "General Information",
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <DetailItem
                  label="Asset Name"
                  value={asset.assetName}
                />

                <DetailItem
                  label="Category"
                  value={asset.category}
                />

                <DetailItem
                  label="Manufacturer"
                  value={asset.manufacturer}
                />

                <DetailItem
                  label="Model"
                  value={asset.model}
                />

                <DetailItem
                  label="Serial Number"
                  value={asset.serialNumber}
                />

                <DetailItem
                  label="Location"
                  value={asset.location}
                />
              </Box>
            )}

            {/* ASSET OWNER */}
            {renderSection(
              "Asset Owner",
              customer ? (
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 38,
                        height: 38,
                        bgcolor: "#EEF2FF",
                        color: "#4F46E5",
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      {customerName.charAt(0).toUpperCase()}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#18233D",
                        }}
                      >
                        {customerName}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 11,
                          color: "#64748B",
                          mt: 0.2,
                        }}
                      >
                        {companyName}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ borderColor: "#EEF0F6" }} />

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        // xs: "1fr",
                         xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(3, minmax(0, 1fr))",
                      },
                      gap: 2,
                    }}
                  >
                    <DetailItem
                      label="Email Address"
                      value={customer.email}
                    />

                    <DetailItem
                      label="Phone Number"
                      value={customer.phone}
                    />
                  </Box>

                  <Typography
                    sx={{
                      fontSize: 10,
                      color: "#64748B",
                      bgcolor: "#F8FAFC",
                      borderRadius: 1,
                      p: 1,
                    }}
                  >
                    This customer is the registered owner of this asset.
                  </Typography>
                </Stack>
              ) : (
                <Typography
                  sx={{ fontSize: 12, color: "#929CAF" }}
                >
                  Customer details are not available.
                </Typography>
              )
            )}

            {/* PURCHASE INFORMATION */}
            {renderSection(
              "Purchase & Warranty",
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <DetailItem
                  label="Purchase Date"
                  value={formatDate(asset.purchaseDate)}
                />

                <DetailItem
                  label="Warranty Expiry"
                  value={formatDate(asset.warrantyExpiry)}
                />

                <DetailItem
                  label="Created Date"
                  value={formatDate(asset.createdAt)}
                />

                <DetailItem
                  label="Last Updated"
                  value={formatDate(asset.updatedAt)}
                />
              </Box>
            )}

            {/* DESCRIPTION */}
            {renderSection(
              "Description",
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#56627A",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {asset.description || "No description provided."}
              </Typography>
            )}
          </Stack>
        ) : (
          <Alert severity="info" sx={{ fontSize: 12 }}>
            Asset details are not available.
          </Alert>
        )}
      </Box>
    </Drawer>
  );
}

export default AssetDetailsDrawer;
