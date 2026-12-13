import express from "express";
import {
  getUsers,
  getUserById,
  updateUser,
  changeUserRole,
  updateUserStatus,
  deleteUser,
  getTechnicians,
  createTechnician,
  getTechnicianById,
  updateTechnician,
  updateTechnicianStatus,
} from "../controllers/userController";

import { protect, authorize } from "../middleware/authMiddleware";

const router = express.Router();

// Technician management
router.get(
  "/technicians",
  protect,
  authorize("admin", "manager"),
  getTechnicians
);

router.post(
  "/technicians",
  protect,
  authorize("admin"),
  createTechnician
);

router.get(
  "/technicians/:id",
  protect,
  authorize("admin", "manager"),
  getTechnicianById
);

router.put(
  "/technicians/:id",
  protect,
  authorize("admin"),
  updateTechnician
);

router.patch(
  "/technicians/:id/status",
  protect,
  authorize("admin"),
  updateTechnicianStatus
);

// General user management — admin only
router.get("/", protect, authorize("admin"), getUsers);

router.get("/:id", protect, authorize("admin"), getUserById);

router.put("/:id", protect, authorize("admin"), updateUser);

router.patch("/:id/role", protect, authorize("admin"), changeUserRole);

router.patch("/:id/status", protect, authorize("admin"), updateUserStatus);

router.delete("/:id", protect, authorize("admin"), deleteUser);

export default router;