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

// Create asset - Admin and Manager
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createAsset
);

// Get assets - Admin, Manager, and Technician
router.get("/", protect, getAssets);

// Get asset details - Admin, Manager, and Technician
router.get("/:id", protect, getAssetById);

// Update asset - Admin and Manager
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateAsset
);

// Update asset status - Admin and Manager
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager"),
  updateAssetStatus
);

// Delete asset - Admin only
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteAsset
);

export default router;