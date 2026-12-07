import express from "express";

import {
  createAsset,
  getAssets,
  getAssetById,
  updateAsset,
  updateAssetStatus,
  deleteAsset,
} from "../controllers/assetController";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware";

const router = express.Router();

// Create asset
router.post("/", protect, authorize("admin", "manager"), createAsset);

// Get all assets
router.get("/", protect, getAssets);

// Get asset by ID
router.get("/:id", protect, getAssetById);

// Update asset
router.put("/:id", protect, authorize("admin", "manager"), updateAsset);

// Update asset status
router.patch("/:id/status", protect, authorize("admin", "manager"), updateAssetStatus);

// Delete asset (Admin only)
router.delete("/:id", protect, authorize("admin"), deleteAsset);

export default router;
