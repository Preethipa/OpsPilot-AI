
const express = require("express");

const {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  assignTechnician,
  updateWorkOrderStatus,
  deleteWorkOrder,
} = require("../controllers/workOrderController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Create work order
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createWorkOrder
);

// Get all work orders
router.get("/", protect, getWorkOrders);

// Get work order by ID
router.get("/:id", protect, getWorkOrderById);

// Update work order
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateWorkOrder
);

// Assign technician
router.patch(
  "/:id/assign",
  protect,
  authorize("admin", "manager"),
  assignTechnician
);

// Update work order status
router.patch(
  "/:id/status",
  protect,
  updateWorkOrderStatus
);

// Delete work order
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteWorkOrder
);

module.exports = router;
