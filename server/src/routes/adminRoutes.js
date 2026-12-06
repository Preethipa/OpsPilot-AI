const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Only Admin can access this route
router.get(
  "/dashboard",
  protect,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to Admin Dashboard",
      user: {
        id: req.user._id,
        name: req.user.name,
        role: req.user.role,
      },
    });
  }
);

module.exports = router;