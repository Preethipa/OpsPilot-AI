
import express from "express";
import type { Request, Response } from "express";
import { protect, authorize } from "../middleware/authMiddleware";

const router = express.Router();

// Only Admin can access this route
router.get(
  "/dashboard",
  protect,
  authorize("admin"),
  (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: {
        id: req.user?._id,
        name: req.user?.name,
        role: req.user?.role,
      },
    });
  }
);

export default router;
