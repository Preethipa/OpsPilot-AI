
import express from "express";

import authRoutes from "./authRoutes";
import userRoutes from "./userRoutes";
import customerRoutes from "./customerRoutes";
import assetRoutes from "./assetRoutes";
import workOrderRoutes from "./workOrderRoutes";
import adminRoutes from "./adminRoutes";

const router = express.Router();

// Authentication
router.use("/auth", authRoutes);

// User Management
router.use("/users", userRoutes);

// Customer Management
router.use("/customers", customerRoutes);

// Asset Management
router.use("/assets", assetRoutes);

// Work Order Management
router.use("/work-orders", workOrderRoutes);

// Admin Dashboard
router.use("/admin", adminRoutes);

export default router;
