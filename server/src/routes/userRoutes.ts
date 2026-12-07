
import express from "express";
import {
  getUsers,
  getUserById,
  updateUser,
  changeUserRole,
  updateUserStatus,
  deleteUser,
} from "../controllers/userController";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", protect, authorize("admin"), getUsers);
router.get("/:id", protect, authorize("admin"), getUserById);
router.put("/:id", protect, authorize("admin"), updateUser);
router.patch("/:id/role", protect, authorize("admin"), changeUserRole);
router.patch("/:id/status", protect, authorize("admin"), updateUserStatus);
router.delete("/:id", protect, authorize("admin"), deleteUser);

export default router;
