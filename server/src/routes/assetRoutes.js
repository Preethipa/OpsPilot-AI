
const express = require("express");

const {
  createAsset,
  getAssets,
  getAssetById,
  updateAsset,
  updateAssetStatus,
  deleteAsset,
} = require("../controllers/assetController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Create asset
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createAsset
);

// Get all assets
router.get("/", protect, getAssets);

// Get asset by ID
router.get("/:id", protect, getAssetById);

// Update asset
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateAsset
);

// Update asset status
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager"),
  updateAssetStatus
);

// Delete asset (Admin only)
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteAsset
);

module.exports = router;
