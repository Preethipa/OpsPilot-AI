
const express = require("express");

const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
} = require("../controllers/customerController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Create customer
router.post(
  "/",
  protect,
  authorize("admin", "manager"),
  createCustomer
);

// Get all customers
router.get("/", protect, getCustomers);

// Get customer by ID
router.get("/:id", protect, getCustomerById);

// Update customer
router.put(
  "/:id",
  protect,
  authorize("admin", "manager"),
  updateCustomer
);

// Activate / Deactivate customer
router.patch(
  "/:id/status",
  protect,
  authorize("admin", "manager"),
  updateCustomerStatus
);

// Delete customer
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteCustomer
);

module.exports = router;
